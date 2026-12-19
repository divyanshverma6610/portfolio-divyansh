import path from "path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { createServer, defineConfig, type Plugin } from "vite";

import { pageForPath, portfolioPages } from "./src/pages";
import { PortfolioHead, sitemapXml } from "./src/PortfolioHead";
import { StartupLoader } from "./src/components/StartupLoader";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Send the loader in the first HTML response, before the app stylesheet and bundle.
function startupShell(): Plugin {
  return {
    name: "startup-shell",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle, path: url }) {
        if (url === "/admin/index.html") return html;
        const fonts = Object.keys(bundle ?? {})
          .filter(file => /\/(?:archivo-latin-wdth|fragment-mono-latin-400)-normal-[^/]+\.woff2$/.test(file))
          .map(file => `<link rel="preload" as="font" href="/${file}" type="font/woff2" crossorigin>`)
          .join("\n");
        const css = readFileSync(path.join(__dirname, "src/components/StartupLoader.css"), "utf8");
        const markup = renderToStaticMarkup(createElement(StartupLoader));
        const stylesheets: string[] = [];
        const shell = html.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/g, tag => {
          stylesheets.push(tag);
          return "";
        });
        return shell
          .replace("<!--startup-style-->", () => `${fonts}<style>${css}</style>`)
          .replace("<!--startup-loader-->", () => markup)
          .replace("<!--app-styles-->", () => stylesheets.join("\n"));
      },
    },
  };
}

// Render the same component tree that the browser hydrates.
function prerenderPages(): Plugin {
  const withHead = (html: string, page: typeof portfolioPages[number]) => html.replace(
    "<!--portfolio-head-->",
    () => renderToStaticMarkup(createElement(PortfolioHead, { page })),
  );
  return {
    name: "prerender-pages",
    enforce: "post",
    transformIndexHtml(html, context) {
      if (context.server) {
        const path = new URL(context.originalUrl ?? context.path, "http://localhost").pathname;
        const id = pageForPath(path);
        const page = portfolioPages.find(candidate => candidate.id === id)!;
        return withHead(html, page);
      }
    },
    // Serve the same section metadata on extensionless preview URLs as in production.
    configurePreviewServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url ?? "/", "http://localhost");
        if (url.pathname === "/admin" || url.pathname === "/admin/") {
          request.url = "/admin/index.html" + url.search;
          return next();
        }
        const id = pageForPath(url.pathname);
        if (id !== "home") request.url = "/" + id + "/index.html" + url.search;
        next();
      });
    },
    configureServer(server) {
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url ?? "/", "http://localhost");
        if (url.pathname === "/admin") request.url = "/admin/index.html" + url.search;
        next();
      });
      server.middlewares.use("/sitemap.xml", (_request, response) => {
        response.setHeader("Content-Type", "application/xml; charset=utf-8");
        response.end(sitemapXml());
      });
    },
    async generateBundle(_, bundle) {
      const entry = bundle["index.html"];
      if (entry?.type !== "asset" || typeof entry.source !== "string") {
        this.error("Portfolio HTML template is missing");
      }
      const template = entry.source;
      const server = await createServer({
        configFile: false,
        root: __dirname,
        optimizeDeps: { noDiscovery: true, include: [] },
        esbuild: { jsx: "automatic" },
        server: { middlewareMode: true, hmr: false, watch: null },
        appType: "custom",
      });
      try {
        const { default: App } = await server.ssrLoadModule("/src/App.tsx");
        const content = renderToString(createElement(App));
        for (const page of portfolioPages) {
          const html = withHead(template, page)
            .replace('<div id="root"></div>', () => '<div id="root">' + content + '</div>');
          if (page.id === "home") entry.source = html;
          else this.emitFile({ type: "asset", fileName: `${page.id}/index.html`, source: html });
        }
        this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemapXml() });
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  // The editor has its own entry, with no scripts or styles added to the portfolio.
  build: {
    rollupOptions: { input: {
      portfolio: path.resolve(__dirname, "index.html"),
      admin: path.resolve(__dirname, "admin/index.html"),
    } },
  },
  plugins: [react(), tailwindcss(), startupShell(), prerenderPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
