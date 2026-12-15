/**
 * The Worker in front of ownsend.dev. The pages are static files (public/); this decides which host serves what:
 *   ownsend.dev                         the site: landing pages, docs, changelog, version.json
 *   ownsend.net, osend.dev and www.*    301 to the same path on ownsend.dev
 *   /install/, /uninstall/, /signin/    to the installer, which runs on its own host (install.ownsend.dev, another
 *                                       Worker: ownsend-dev/ownsend, installer/), so its cookies never reach these pages
 * Every docs page has a Markdown twin beside it, <page>index.md (docs/scripts/llms.mjs). A request for the page that
 * names text/markdown in Accept gets the twin at the page's own address. The twins are never indexed and name their page
 * as canonical.
 * Plain http on the site's host goes to https on the same host, so every page has one address (browsers already refuse
 * http on .dev names; crawlers do not). The other names redirect to https anyway, in one step.
 */
export interface Env { ASSETS: Fetcher; SITE_ORIGIN: string; INSTALLER_ORIGIN: string }

const INSTALLER_PATH = /^\/(install|uninstall|signin)(\/|$)/;
const DOCS_PAGE = /^\/docs\/(?:[^.]*\/)?$/, DOCS_TWIN = /^(\/docs\/(?:.*\/)?)index\.md$/;

/** A file of the site. The docs' Markdown twins get their headers here, and a docs page is answered with its twin when asked for Markdown. */
async function asset(req: Request, env: Env, url: URL, canonical: string): Promise<Response> {
  const markdown = (r: Response, page: string) => {
    const out = new Response(r.body, r);
    if (r.ok) out.headers.set("Content-Type", "text/markdown; charset=utf-8");
    out.headers.set("X-Robots-Tag", "noindex");
    out.headers.set("Link", `<${canonical}${page}>; rel="canonical"`);
    out.headers.set("Vary", "Accept");
    return out;
  };
  const twin = DOCS_TWIN.exec(url.pathname);
  if (twin) { const r = await env.ASSETS.fetch(req); return r.ok || r.status === 304 ? markdown(r, twin[1]!) : r; }
  if (!DOCS_PAGE.test(url.pathname) || (req.method !== "GET" && req.method !== "HEAD")) return env.ASSETS.fetch(req);
  if (/\btext\/markdown\b/i.test(req.headers.get("Accept") ?? "")) {
    const r = await env.ASSETS.fetch(new Request(`${url.origin}${url.pathname}index.md`, req));
    if (r.ok || r.status === 304) return markdown(r, url.pathname);
  }
  const r = await env.ASSETS.fetch(req);
  const out = new Response(r.body, r);
  out.headers.append("Vary", "Accept");
  return out;
}

const moved = (to: string, status = 301) => new Response(null, { status, headers: { Location: to, "Cache-Control": "public, max-age=3600" } });

export async function route(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url);
  const site = new URL(env.SITE_ORIGIN), installer = new URL(env.INSTALLER_ORIGIN);
  const rest = url.pathname + url.search;
  // A POST keeps its method and body across a redirect only with 308.
  const keep = req.method === "GET" || req.method === "HEAD" ? 301 : 308;
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";

  if (INSTALLER_PATH.test(url.pathname) && (local || url.host === site.host)) return moved(`${installer.origin}${rest}`, keep);
  if (local) return asset(req, env, url, site.origin);
  if (url.protocol === "http:" && url.host === site.host) return moved(`https://${url.host}${rest}`, keep);
  if (url.host === site.host) return asset(req, env, url, site.origin);
  // ownsend.net, osend.dev, www.ownsend.dev and any other name routed here.
  return moved(`${site.origin}${rest}`, keep);
}

export default { fetch: (req: Request, env: Env) => route(req, env) } satisfies ExportedHandler<Env>;
