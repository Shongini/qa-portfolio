export type Locale = "en" | "pl";
export type Page = "home" | "vela-ai";

export interface RouteDefinition {
  locale: Locale;
  page: Page;
  path: string;
}

export const routes = [
  { locale: "en", page: "home", path: "/" },
  { locale: "pl", page: "home", path: "/pl/" },
  { locale: "en", page: "vela-ai", path: "/projects/vela-ai/" },
  { locale: "pl", page: "vela-ai", path: "/pl/projects/vela-ai/" },
] as const satisfies readonly RouteDefinition[];

export function normalizeBase(base: string): string {
  const segments = base.split("/").filter(Boolean);
  if (!segments.every((segment) => /^[\w-]+$/.test(segment))) {
    throw new Error("VITE_BASE must be a URL pathname");
  }
  return segments.length ? `/${segments.join("/")}/` : "/";
}

export function withBase(base: string, route: RouteDefinition, hash = ""): string {
  return `${normalizeBase(base)}${route.path.slice(1)}${hash}`;
}

export function resolveRoute(pathname: string, base: string): RouteDefinition | undefined {
  const prefix = normalizeBase(base);
  if (!pathname.startsWith(prefix)) return undefined;
  const path = `/${pathname.slice(prefix.length)}`.replace(/\/index\.html$/, "/");
  return routes.find((route) => route.path === path);
}

export function routeFor(page: Page, locale: Locale): RouteDefinition {
  const route = routes.find((entry) => entry.page === page && entry.locale === locale);
  if (!route) throw new Error("Missing route for page and locale");
  return route;
}
