// The docs at ownsend.dev/docs/: built into ../public/docs/ (gitignored) by the site's build (npm run build at the
// root), and served by the site Worker with the rest of public/. Pages are Markdown in src/content/docs/; the SDK pages are written
// from the SDK repositories' READMEs at a pinned tag (scripts/sync-sdk-docs.mjs, sdk-versions.json).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import starlight from "@astrojs/starlight";

// The sitemap's <lastmod>: the day of the last commit that changed the page's source. A page not changed since this
// repository's first commit keeps the day it had before (../scripts/dates.json). A page with no source in git (the SDK
// pages, written from the SDK repositories) or a build outside a git checkout gets none, which is allowed. So does
// every page in a shallow clone, where git would date the older ones from the clone's boundary commit.
const docsDir = new URL("./src/content/docs/", import.meta.url).pathname;
const gitOut = (args) => execFileSync("git", args, { cwd: docsDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
let fullHistory = false, firstCommits = new Set();
try {
  fullHistory = gitOut(["rev-parse", "--is-shallow-repository"]) === "false";
  if (fullHistory) firstCommits = new Set(gitOut(["rev-list", "--max-parents=0", "HEAD"]).split("\n"));
} catch { /* not a git checkout */ }
const carried = JSON.parse(readFileSync(new URL("../scripts/dates.json", import.meta.url), "utf8"));
function lastmod(url) {
  if (!fullHistory) return undefined;
  const slug = new URL(url).pathname.replace(/^\/docs\//, "").replace(/\/$/, "");
  const file = [`${slug || "index"}.md`, `${slug || "index"}.mdx`, `${slug}/index.md`, `${slug}/index.mdx`].find((f) => existsSync(docsDir + f));
  if (!file) return undefined;
  try {
    const [sha, day] = gitOut(["log", "-1", "--format=%H %cs", "--", file]).split(" ");
    return (firstCommits.has(sha) && carried[`docs/src/content/docs/${file}`]) || day || undefined;
  } catch {
    return undefined;
  }
}

export default defineConfig({
  site: "https://ownsend.dev",
  base: "/docs",
  trailingSlash: "always",
  outDir: "../public/docs",
  build: { format: "directory" },
  integrations: [
    // Named here so it carries dates; Starlight adds its own, undated, only when this one is absent.
    sitemap({ serialize: (item) => ({ ...item, lastmod: lastmod(item.url) }) }),
    starlight({
      title: "Ownsend docs",
      description: "Install Ownsend on your Cloudflare account and send transactional email through its Resend-compatible API.",
      logo: { src: "./src/assets/logo.svg", alt: "" },
      favicon: "/favicon.svg",
      customCss: ["./src/styles/ownsend.css"],
      components: { SiteTitle: "./src/components/SiteTitle.astro", Head: "./src/components/Head.astro" },
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/ownsend-dev/ownsend" }],
      editLink: { baseUrl: "https://github.com/ownsend-dev/site/edit/main/docs/" },
      expressiveCode: { themes: ["github-dark-default", "github-light-default"] },
      head: [
        { tag: "meta", attrs: { property: "og:image", content: "https://ownsend.dev/og.png?v=4" } },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "/apple-touch-icon.png" } },
        // Cloudflare Web Analytics, as on the site's other pages (public/privacy says what it counts).
        { tag: "script", attrs: { defer: true, src: "https://static.cloudflareinsights.com/beacon.min.js", "data-cf-beacon": '{"token": "4a441451ade6453483b8a2b899be379a"}' } },
      ],
      sidebar: [
        { label: "Get started", items: [{ autogenerate: { directory: "get-started" } }] },
        { label: "API reference", items: [{ autogenerate: { directory: "api" } }] },
        { label: "SDKs", items: [{ autogenerate: { directory: "sdks" } }] },
        { label: "Agents (MCP)", items: [{ autogenerate: { directory: "mcp" } }] },
        { label: "Run Ownsend", items: [{ autogenerate: { directory: "run" } }] },
        {
          label: "More",
          items: [
            { label: "Send email from Cloudflare Workers", link: "https://ownsend.dev/guides/send-email-from-cloudflare-workers/" },
            { label: "Email Routing to a webhook", link: "https://ownsend.dev/guides/cloudflare-email-routing-to-webhook/" },
            { label: "Ownsend vs Resend", link: "https://ownsend.dev/vs/resend/" },
            { label: "Changelog", link: "https://ownsend.dev/changelog/" },
            { label: "ownsend.dev", link: "https://ownsend.dev/" },
          ],
        },
      ],
    }),
  ],
});
