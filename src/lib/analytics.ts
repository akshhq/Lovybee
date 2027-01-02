/** Only clean, public catalogue paths are eligible for optional measurement. */
export function analyticsAllowed(pathname: string, query: string, hasHash: boolean): boolean {
  if (query || hasHash) return false;
  const p = pathname.replace(/\/+$/, "") || "/";
  return p === "/" || p === "/shop" || p === "/about" ||
    /^(?:\/lifestyle|\/skin-care-beauty)(?:\/collection)?$/.test(p) ||
    /^\/(?:category|products)\/[a-z0-9-]+$/.test(p);
}
