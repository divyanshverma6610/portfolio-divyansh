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
      handler(html) {
        const css = ["StartupLoader.css", "ActionButton.css"]
          .map(file => readFileSync(path.join(__dirname, "src/components", file), "utf8"))
          .join("\n");
        const markup = renderToStaticMarkup(createElement(StartupLoader));
        const stylesheets: string[] = [];
        const shell = html.replace(/<link\b[^>]*\brel="stylesheet"[^>]*>/g, tag => {
          stylesheets.push(tag);
          return "";
        });
        return shell
          .replace("<!--startup-style-->", () => `<style>${css}</style>`)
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
    configureServer(server) {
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
        const { loadApp } = await server.ssrLoadModule("/src/App.tsx");
        for (const page of portfolioPages) {
          const view = await loadApp(page.id);
          const route = Object.values(bundle).find(chunk => chunk.type === "chunk"
            && chunk.isDynamicEntry && chunk.name.toLowerCase() === page.id);
          const html = withHead(template, page)
            .replace("<!--page-preload-->", () => route ? `<link rel="modulepreload" href="/${route.fileName}" />` : "")
            .replace('<div id="root"></div>', () => '<div id="root">' + renderToString(view) + '</div>');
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
  // Keep the prerendered pages styled even when a route bundle is unavailable.
  build: { cssCodeSplit: false },
  plugins: [react(), tailwindcss(), startupShell(), prerenderPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
