import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer, defineConfig, type Plugin } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
  plugins: [react(), tailwindcss(), viteSingleFile(), prerenderHome()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
