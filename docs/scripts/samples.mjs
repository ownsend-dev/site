// The code samples the docs show come from real source files, compiled before every build (check-samples.mjs):
// samples/ts/<name>.ts, samples/go/<name>.go and samples/py/<name>.py. A page (.mdx) asks for one with the Sample component:
//
//   <Sample lang="ts" name="send" />
//
// and gets what is between the file's "// docs:start" and "// docs:end" lines ("# docs:start" and "# docs:end" in
// Python), with the common indent removed.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

// From the package directory, where npm runs every script: the Sample component is bundled, so its own path says nothing.
const root = path.resolve(process.cwd(), "samples");
const DIRS = { ts: "ts", go: "go", py: "py" };
/** What starts a comment line, so the markers read "// docs:start" or "# docs:start". */
const COMMENT = { ts: "//", go: "//", py: "#" };
/** Each <Sample lang="…" name="…" /> in a page's source. */
export const SAMPLE_TAG = /<Sample\s+lang="(\w+)"\s+name="([^"]+)"[^>]*\/>/g;

export function loadSample(lang, name) {
  const dir = DIRS[lang];
  if (!dir) throw new Error(`Sample ${name}: no samples for the language "${lang}" (ts, go or py)`);
  const file = path.join(root, dir, `${name}.${lang}`);
  if (!existsSync(file)) throw new Error(`Sample ${name}: ${path.relative(path.dirname(root), file)} does not exist`);
  const lines = readFileSync(file, "utf8").split("\n");
  const c = COMMENT[lang];
  const a = lines.findIndex((l) => l.trim() === `${c} docs:start`);
  const b = lines.findIndex((l) => l.trim() === `${c} docs:end`);
  if (a < 0 || b <= a) throw new Error(`${path.relative(path.dirname(root), file)}: needs a "${c} docs:start" line and a "${c} docs:end" line after it`);
  const body = lines.slice(a + 1, b);
  const indent = Math.min(...body.filter((l) => l.trim()).map((l) => /^\s*/.exec(l)[0].length));
  return body.map((l) => l.slice(indent)).join("\n").replace(/^\n+|\n+$/g, "");
}

/** Every sample on disk, as "ts:send". */
export function allSamples() {
  return Object.entries(DIRS).flatMap(([lang, dir]) =>
    readdirSync(path.join(root, dir)).filter((f) => f.endsWith(`.${lang}`) && readFileSync(path.join(root, dir, f), "utf8").includes(`${COMMENT[lang]} docs:start`)).map((f) => `${lang}:${f.slice(0, -lang.length - 1)}`));
}
