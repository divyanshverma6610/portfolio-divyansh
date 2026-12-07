import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { pageForPath } from "./pages";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App page={pageForPath(window.location.pathname)} />
  </StrictMode>
);

if (root.hasChildNodes()) {
  hydrateRoot(root, app);
} else {
  createRoot(root).render(app);
}
