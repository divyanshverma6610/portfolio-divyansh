import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import { loadApp } from "./App";
import { installPageTransitions } from "./pageTransitions";
import { pageForPath } from "./pages";

const root = document.getElementById("root")!;
installPageTransitions(root);

loadApp(pageForPath(window.location.pathname)).then(view => {
  const app = <StrictMode>{view}</StrictMode>;
  if (root.hasChildNodes()) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
}).catch(error => {
  // Leave prerendered content and navigation available if a page chunk fails.
  document.dispatchEvent(new Event('portfolio-page-ready'));
  console.error(error);
});
