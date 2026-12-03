import path from "path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { createServer, defineConfig, type Plugin } from "vite";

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
function prerenderHome(): Plugin {
  return {
    name: "prerender-home",
    apply: "build",
    async transformIndexHtml(html) {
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
        const markup = renderToString(createElement(App));
        return html.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>');
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), prerenderHome(), startupShell()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
