import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App, { NotFound } from "./App";
import { resolveRoute } from "./routing";
import "./fonts";
import "./index.css";
import "./profile.css";
import "./home-sections.css";
import "./case-study.css";

const root = document.getElementById("root");
if (!root) throw new Error("Missing portfolio root");

const base = import.meta.env.BASE_URL;
const route = resolveRoute(window.location.pathname, base);
const page = root.dataset.document === "not-found" || !route ? <NotFound base={base} /> : <App route={route} base={base} />;
const tree = <StrictMode>{page}</StrictMode>;

if (root.hasChildNodes()) hydrateRoot(root, tree);
else createRoot(root).render(tree);
