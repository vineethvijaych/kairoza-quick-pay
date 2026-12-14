import { useEffect, useState } from "react";

export interface AppRoute {
  path: string;
  search: string;
}

/** Vite's public base, always with a trailing slash (e.g. /kairoza-quick-pay/). */
export const baseUrl = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

function parseHash(hash: string): AppRoute | null {
  if (!hash.startsWith("#/")) return null;
  const value = hash.slice(1);
  const queryIndex = value.indexOf("?");
  return {
    path: (queryIndex === -1 ? value : value.slice(0, queryIndex)) || "/",
    search: queryIndex === -1 ? "" : value.slice(queryIndex + 1),
  };
}

function pathFromLocation(): AppRoute {
  const baseWithoutTrailing = baseUrl.replace(/\/$/, "");
  let pathname = location.pathname;
  if (baseWithoutTrailing && pathname.startsWith(baseWithoutTrailing)) {
    pathname = pathname.slice(baseWithoutTrailing.length) || "/";
  }
  if (!pathname.startsWith("/")) pathname = `/${pathname}`;
  return {
    path: pathname === "/index.html" ? "/" : pathname,
    search: location.search.replace(/^\?/, ""),
  };
}

/** Current in-app route. Hash routes are canonical on static hosts; path routes remain supported. */
export function readRoute(): AppRoute {
  return parseHash(location.hash) ?? pathFromLocation();
}

/** Build an in-app hash link that works at any deployment base path. */
export function routeHref(path: string): string {
  return `#${path.startsWith("/") ? path : `/${path}`}`;
}

export function navigate(path: string) {
  const href = routeHref(path);
  if (location.hash !== href) location.hash = href;
}

/** Re-render when the browser navigates via hash links, back or forward. */
export function useAppRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(readRoute);
  useEffect(() => {
    const sync = () => setRoute(readRoute());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  return route;
}

/**
 * Keep previously shared /admin paths working. The path route is replaced with
 * the hash route without adding a history entry, then the app renders normally.
 */
export function migratePathRoute() {
  if (location.hash.startsWith("#/")) return;
  const route = pathFromLocation();
  if (route.path === "/admin" || route.path.startsWith("/admin/")) {
    const search = route.search ? `?${route.search}` : "";
    history.replaceState(
      null,
      "",
      `${baseUrl}${routeHref(route.path)}${search}`,
    );
  }
}
