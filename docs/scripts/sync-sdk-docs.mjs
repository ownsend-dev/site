// The SDK pages come from the SDK repositories' READMEs at the tag pinned in sdk-versions.json: the README stays the
// SDK's full reference (npm and pkg.go.dev show it), and the docs show the released one, not whatever is on main.
// Source, in order: a sibling checkout that has the tag (../../ownsend-node, offline and exact), else GitHub's
// tarball of the tag. Writes src/content/docs/sdks/<slug>.md (gitignored).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const here = path.resolve(import.meta.dirname, "..");
const pins = JSON.parse(readFileSync(path.join(here, "sdk-versions.json"), "utf8"));
const out = path.join(here, "src/content/docs/sdks");
mkdirSync(out, { recursive: true });

async function readme({ repo, ref }) {
  const sibling = path.resolve(here, "../..", repo.split("/")[1]);
  if (existsSync(path.join(sibling, ".git"))) {
    try {
      return { text: execFileSync("git", ["-C", sibling, "show", `${ref}:README.md`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }), from: sibling };
    } catch { /* the checkout lacks the tag: fall through to GitHub */ }
  }
  const url = `https://raw.githubusercontent.com/${repo}/${ref}/README.md`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return { text: await res.text(), from: url };
}

// The API reference's old single-page anchors, now one page each.
const API = new Set(["auth", "sandbox", "send", "templates", "batch", "schedule", "get", "errors", "webhooks", "inbound", "compat", "versioning"]);
const SUB = { "inbound-api": "inbound", "inbound-list": "inbound" };
const MOVED = { mcp: "/docs/mcp/", "mcp-owner": "/docs/mcp/owner/", alerts: "/docs/run/alerts/" }; // out of the API section

function transform(md, { repo, ref }) {
  md = md.replace(/^# .*\n+/, ""); // the page title comes from the frontmatter
  md = md.replace(/\n## Releasing \(maintainers\)[\s\S]*?(?=\n## |$)/, "\n"); // for contributors, not readers
  md = md.replace(/\]\((?:https:\/\/ownsend\.dev)?\/api\/?(?:#([a-z-]+))?\)/g, (_, a) =>
    !a ? "](/docs/api/)" : MOVED[a] ? `](${MOVED[a]})` : API.has(a) ? `](/docs/api/${a}/)` : SUB[a] ? `](/docs/api/${SUB[a]}/#${a})` : "](/docs/api/)");
  md = md.replace(/\]\((?!https?:|mailto:|#|\/)([^)\s]+)\)/g, (_, rel) => `](https://github.com/${repo}/blob/${ref}/${rel})`);
  return md.trimEnd() + "\n";
}

for (const pin of Object.values(pins)) {
  const { text, from } = await readme(pin);
  const version = pin.ref.replace(/^v/, "");
  const body = transform(text, pin);
  const fm = [
    "---",
    `title: ${pin.title}`,
    `description: ${JSON.stringify(`The official ${pin.title} for Ownsend (${pin.install}): send, schedule and batch email, read inbound mail, verify webhooks. Version ${version}.`)}`,
    "editUrl: false",
    "sidebar:",
    `  order: ${pin.order}`,
    "---",
    "",
    `:::note\nVersion ${version}, from [${pin.repo}](https://github.com/${pin.repo}/tree/${pin.ref})'s README.\n:::`,
    "",
    "",
  ].join("\n");
  writeFileSync(path.join(out, `${pin.slug}.md`), fm + body);
  console.log(`sdk docs: ${pin.slug} ${pin.ref} from ${from}`);
}
