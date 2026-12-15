import { describe, it, expect } from "vitest";
import { route, type Env } from "../src/worker";

/** Which host serves what (src/worker.ts). The files themselves are stood in for by a fake that names the path asked. */
const ASSETS = { fetch: async (r: Request | string) => { const u = new URL(typeof r === "string" ? r : r.url); return u.pathname === "/version.json" ? Response.json({ version: "0.1.38" }) : new Response(`asset ${u.pathname}`); } } as unknown as Fetcher;
const env: Env = { ASSETS, SITE_ORIGIN: "https://ownsend.dev", INSTALLER_ORIGIN: "https://install.ownsend.dev" };
const go = (url: string, init?: RequestInit) => route(new Request(url, { redirect: "manual", ...init }), env);

describe("the site's hosts", () => {
  it("ownsend.net, osend.dev and www go to the same path on ownsend.dev, even their own version.json", async () => {
    for (const host of ["ownsend.net", "osend.dev", "www.ownsend.dev"]) {
      const r = await go(`https://${host}/vs/resend/?a=1`);
      expect([r.status, r.headers.get("location")]).toEqual([301, "https://ownsend.dev/vs/resend/?a=1"]);
      expect((await go(`https://${host}/version.json`)).status).toBe(301);
      // Straight to the site, not through the installer's host first.
      expect((await go(`https://${host}/install/`)).headers.get("location")).toBe("https://ownsend.dev/install/");
    }
  });

  it("ownsend.dev serves the site and sends installer pages and calls to the installer's host", async () => {
    const page = await go("https://ownsend.dev/changelog/");
    expect([page.status, await page.text()]).toEqual([200, "asset /changelog/"]);
    expect((await go("https://ownsend.dev/version.json")).status).toBe(200);
    for (const p of ["/install/", "/install/login", "/install/login?then=signin", "/install/callback?code=x", "/uninstall/", "/signin/", "/install/bundle/manifest.json"]) {
      const r = await go(`https://ownsend.dev${p}`);
      expect([r.status, r.headers.get("location")], p).toEqual([301, `https://install.ownsend.dev${p}`]);
    }
    expect((await go("https://ownsend.dev/installed")).status).toBe(200); // a prefix is not a match
    // The docs, the old API page that forwards into them, and llms.txt are the site's own files.
    for (const p of ["/docs/", "/docs/api/send/", "/api/", "/llms.txt", "/llms-full.txt"]) {
      const r = await go(`https://ownsend.dev${p}`);
      expect([r.status, await r.text()], p).toEqual([200, `asset ${p}`]);
    }
  });

  it("a POST is redirected with 308 so it keeps its method and body", async () => {
    const r = await go("https://ownsend.dev/install/api/preflight", { method: "POST", body: "{}" });
    expect([r.status, r.headers.get("location")]).toEqual([308, "https://install.ownsend.dev/install/api/preflight"]);
  });

  it("a docs page is also Markdown: at index.md beside it, and at its own address when the client asks for it", async () => {
    const twin = await go("https://ownsend.dev/docs/api/send/index.md");
    expect([twin.status, await twin.text()]).toEqual([200, "asset /docs/api/send/index.md"]);
    expect(twin.headers.get("content-type")).toBe("text/markdown; charset=utf-8");
    expect(twin.headers.get("x-robots-tag")).toBe("noindex");
    expect(twin.headers.get("link")).toBe('<https://ownsend.dev/docs/api/send/>; rel="canonical"');
    for (const [page, accept] of [["/docs/api/send/", "text/markdown, text/html, */*"], ["/docs/", "text/markdown"]] as const) {
      const r = await go(`https://ownsend.dev${page}`, { headers: { Accept: accept } });
      expect([r.status, await r.text()], page).toEqual([200, `asset ${page}index.md`]);
      expect([r.headers.get("content-type"), r.headers.get("vary"), r.headers.get("link")], page).toEqual(["text/markdown; charset=utf-8", "Accept", `<https://ownsend.dev${page}>; rel="canonical"`]);
    }
    // A browser gets the page, which says its answer depends on Accept.
    const html = await go("https://ownsend.dev/docs/api/send/", { headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" } });
    expect([await html.text(), html.headers.get("vary"), html.headers.get("x-robots-tag")]).toEqual(["asset /docs/api/send/", "Accept", null]);
    // Only the docs have twins: elsewhere the header changes nothing, and a POST is left alone.
    const home = await go("https://ownsend.dev/vs/resend/", { headers: { Accept: "text/markdown" } });
    expect([await home.text(), home.headers.get("vary")]).toEqual(["asset /vs/resend/", null]);
    expect(await (await go("https://ownsend.dev/docs/sitemap-index.xml", { headers: { Accept: "text/markdown" } })).text()).toBe("asset /docs/sitemap-index.xml");
  });

  it("plain http goes to https: on the same host for the site, straight to the site for the other names", async () => {
    for (const [from, to] of [
      ["http://ownsend.dev/", "https://ownsend.dev/"],
      ["http://ownsend.dev/docs/api/send/?a=1", "https://ownsend.dev/docs/api/send/?a=1"],
      ["http://ownsend.dev/version.json", "https://ownsend.dev/version.json"],
      ["http://ownsend.net/vs/resend/", "https://ownsend.dev/vs/resend/"],
      ["http://www.ownsend.dev/", "https://ownsend.dev/"],
      ["http://ownsend.dev/install/login", "https://install.ownsend.dev/install/login"],
    ]) {
      const r = await go(from);
      expect([r.status, r.headers.get("location")], from).toEqual([301, to]);
    }
  });

  it("wrangler dev on localhost serves the site, and still points at the real installer", async () => {
    expect((await go("http://localhost:8787/changelog/")).status).toBe(200);
    expect((await go("http://127.0.0.1:8787/install/")).headers.get("location")).toBe("https://install.ownsend.dev/install/");
    expect((await go("http://localhost.example.com/changelog/")).status).toBe(301); // not a prefix match
  });
});
