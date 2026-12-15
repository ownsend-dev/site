// llms.txt and llms-full.txt at the site's root (public/, gitignored), from the docs' Markdown sources in sidebar
// order: one fetch gives an agent the whole API, as the single-page /api/ did before the docs were split.
// Each docs page is also written as Markdown beside its HTML, <page address>index.md: llms.txt links to those,
// and the site Worker serves them at the page's own address to a client that asks for text/markdown.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { loadSample } from "./samples.mjs";

const here = path.resolve(import.meta.dirname, "..");
const docs = path.join(here, "src/content/docs");
const pub = path.resolve(here, "../public");
const SITE = "https://ownsend.dev";

function parse(file) {
  const text = readFileSync(file, "utf8");
  const m = /^---\n([\s\S]*?)\n---\n/.exec(text);
  const fm = m ? m[1] : "";
  const get = (k) => (new RegExp(`^${k}:\\s*(.*)$`, "m").exec(fm)?.[1] ?? "").replace(/^"(.*)"$/, "$1");
  const order = Number(/^\s+order:\s*(\d+)/m.exec(fm)?.[1] ?? 99);
  let body = m ? text.slice(m[0].length) : text;
  body = body.replace(/^import .*\n/gm, "").replace(/<CardGrid>[\s\S]*?<\/CardGrid>\n?/g, "");
  body = body.replace(/^[ \t]*<Sample\s+lang="(\w+)"\s+name="([^"]+)"[^>]*\/>/gm, (_, lang, name) => "```" + lang + "\n" + loadSample(lang, name) + "\n```");
  body = body.replace(/^\s*<\/?Tabs[^>]*>\n/gm, "").replace(/^\s*<TabItem label="([^"]+)">\n/gm, "$1:\n").replace(/\\([{}])/g, "$1").replace(/^\s*<\/TabItem>\n/gm, "");
  body = body.replace(/:::note\n([\s\S]*?)\n:::/g, "$1");
  body = body.replace(/\]\(\/(?!\/)/g, `](${SITE}/`);
  return { title: get("title"), description: get("description"), order, body: body.trim() };
}

function section(dir) {
  const d = path.join(docs, dir);
  return readdirSync(d).filter((f) => /\.mdx?$/.test(f)).map((f) => {
    const slug = f.replace(/\.mdx?$/, "");
    return { ...parse(path.join(d, f)), url: `${SITE}/docs/${dir}/${slug === "index" ? "" : slug + "/"}` };
  }).sort((a, b) => a.order - b.order);
}

const home = parse(path.join(docs, "index.mdx"));
const groups = [["Get started", section("get-started")], ["API reference", section("api")], ["SDKs", section("sdks")], ["Agents (MCP)", section("mcp")], ["Run Ownsend", section("run")]];

// A page outside the docs, hand-written HTML: its own title and description say what it is.
function htmlPage(rel) {
  const html = readFileSync(path.join(pub, rel, "index.html"), "utf8");
  const text = (s) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  return { title: text(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? rel), description: text(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] ?? ""), url: `${SITE}/${rel}/` };
}
const under = (dir) => readdirSync(path.join(pub, dir), { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(path.join(pub, dir, d.name, "index.html"))).map((d) => htmlPage(`${dir}/${d.name}`)).sort((a, b) => a.url.localeCompare(b.url));
const more = [
  { title: "What it costs", description: "Ownsend is free and MIT-licensed; Cloudflare bills the mail. The figures, a calculator, and where Resend is cheaper.", url: `${SITE}/#cost` },
  ...under("guides"), htmlPage("vs"), ...under("vs"), htmlPage("changelog"),
  { title: "Source code", description: "The Worker that gets installed, MIT-licensed.", url: "https://github.com/ownsend-dev/ownsend" },
];

const missing = groups.flatMap(([, pages]) => pages).filter((p) => !p.description).map((p) => p.url);
if (missing.length) { console.error(`llms: no description in the front matter of ${missing.join(", ")}`); process.exit(1); }

const index = [`# Ownsend`, "", `> ${home.description}`, "", home.body.split("\n\n")[0], "",
  `The links below lead to Markdown. Every docs page has it at its own address with index.md added, and a request for the page with \`Accept: text/markdown\` gets the same. The whole documentation as one file: ${SITE}/llms-full.txt`, ""];
for (const [label, pages] of groups) {
  index.push(`## ${label}`, "");
  for (const p of pages) index.push(`- [${p.title}](${p.url}index.md): ${p.description}`);
  index.push("");
}
// "Optional" is the llms.txt name for what a reader short of room may skip. These pages are HTML.
index.push("## Optional", "");
for (const p of more) index.push(`- [${p.title}](${p.url}): ${p.description}`);
index.push("");
writeFileSync(path.join(pub, "llms.txt"), index.join("\n"));

// Each docs page as Markdown, beside its HTML.
const pageMd = (p) => [`# ${p.title}`, "", ...(p.description ? [`> ${p.description}`, ""] : []), `Source: ${p.url}`, "", p.body, ""].join("\n");
for (const p of [{ ...home, url: `${SITE}/docs/` }, ...groups.flatMap(([, pages]) => pages)]) {
  const dir = path.join(pub, new URL(p.url).pathname);
  if (!existsSync(path.join(dir, "index.html"))) { console.error(`llms: ${p.url} has no built page to sit beside`); process.exit(1); }
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, "index.md"), pageMd(p));
}

const full = [`# Ownsend documentation`, "", `> ${home.description}`, "", home.body, ""];
for (const [label, pages] of groups) {
  full.push(`# ${label}`, "");
  for (const p of pages) full.push(`## ${p.title}`, "", `Source: ${p.url}`, "", p.body.replace(/^(#{2,5}) /gm, "#$1 "), "");
}
if (/<Sample\b|<\/?TabItem\b/.test(full.join("\n"))) { console.error("llms: component markup was left in llms-full.txt"); process.exit(1); }
writeFileSync(path.join(pub, "llms-full.txt"), full.join("\n"));
console.log(`llms.txt: ${groups.reduce((n, [, p]) => n + p.length, 0)} pages`);
