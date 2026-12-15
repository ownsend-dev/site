// Before the docs build: the samples compile against the SDK releases the docs are pinned to (sdk-versions.json), every
// sample a page asks for exists, and every sample is used. A failure here fails the build.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { SAMPLE_TAG, allSamples, loadSample } from "./samples.mjs";

const here = path.resolve(import.meta.dirname, "..");
const fail = (msg) => { console.error(`samples: ${msg}`); process.exit(1); };
const pins = JSON.parse(readFileSync(path.join(here, "sdk-versions.json"), "utf8"));

// The samples compile against the same releases as the SDK pages show.
const npmPin = JSON.parse(readFileSync(path.join(here, "package.json"), "utf8")).devDependencies?.ownsend;
if (`v${npmPin}` !== pins.typescript.ref) fail(`package.json pins ownsend ${npmPin}, sdk-versions.json says ${pins.typescript.ref}`);
const goMod = readFileSync(path.join(here, "samples/go/go.mod"), "utf8");
const goPin = /ownsend-go (v[0-9.]+)/.exec(goMod)?.[1];
if (goPin !== pins.go.ref) fail(`samples/go/go.mod requires ownsend-go ${goPin}, sdk-versions.json says ${pins.go.ref}`);
const pyDir = path.join(here, "samples/py");
const pyReq = readFileSync(path.join(pyDir, "requirements.txt"), "utf8");
const pyPin = /^ownsend==([0-9.]+)$/m.exec(pyReq)?.[1];
if (`v${pyPin}` !== pins.python.ref) fail(`samples/py/requirements.txt pins ownsend ${pyPin}, sdk-versions.json says ${pins.python.ref}`);

// Pages and samples agree.
const used = new Set();
const docs = path.join(here, "src/content/docs");
for (const f of readdirSync(docs, { recursive: true }).filter((f) => /\.mdx?$/.test(f))) {
  // Not what a page only mentions: MDX comments and code blocks are not rendered as samples.
  const source = readFileSync(path.join(docs, f), "utf8").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*```[\s\S]*?^\s*```/gm, "");
  for (const [, lang, name] of source.matchAll(SAMPLE_TAG)) {
    try { loadSample(lang, name); } catch (e) { fail(`${f}: ${e.message}`); }
    used.add(`${lang}:${name}`);
  }
}
const unused = allSamples().filter((s) => !used.has(s));
if (unused.length) fail(`not shown on any page: ${unused.join(", ")}`);

const run = (cmd, args, cwd, what) => {
  try { execFileSync(cmd, args, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" }); }
  catch (e) { fail(e.code === "ENOENT" ? `${cmd} is not installed: it is needed to compile ${what}` : `${what} do not compile:\n${e.stdout ?? ""}${e.stderr ?? ""}`); }
};
run(path.join(here, "node_modules/.bin/tsc"), ["-p", "samples/ts"], here, "the TypeScript samples");
run("go", ["vet", "./..."], path.join(here, "samples/go"), "the Go samples");
// A file Go leaves out of the build (a name ending _test.go or _windows.go, a build tag) would be shown without being compiled.
const built = new Set(execFileSync("go", ["list", "-f", '{{join .GoFiles "\\n"}}', "."], { cwd: path.join(here, "samples/go"), encoding: "utf8" }).split("\n"));
const skipped = [...used].filter((s) => s.startsWith("go:") && !built.has(`${s.slice(3)}.go`));
if (skipped.length) fail(`shown but not compiled by Go: ${skipped.join(", ")}`);
// Python: type-checked by mypy in a virtualenv of its own (samples/py/.venv, git-ignored), made again when requirements.txt changes.
const venv = path.join(pyDir, ".venv");
const stamp = path.join(venv, "requirements.stamp");
if (!existsSync(stamp) || readFileSync(stamp, "utf8") !== pyReq) {
  rmSync(venv, { recursive: true, force: true });
  // The SDK needs Python 3.10 or later; the python3 a Mac ships with is older. OWNSEND_DOCS_PYTHON names another one.
  const python = process.env.OWNSEND_DOCS_PYTHON || "python3";
  try { execFileSync(python, ["-c", "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)"], { stdio: "ignore" }); }
  catch (e) { fail(e.code === "ENOENT" ? `${python} is not installed: it is needed to check the Python samples` : `${python} is older than Python 3.10, which the Python samples need: set OWNSEND_DOCS_PYTHON to a newer one`); }
  run(python, ["-m", "venv", venv], pyDir, `the Python samples (${python} -m venv)`);
  run(path.join(venv, "bin/python"), ["-m", "pip", "install", "--quiet", "--disable-pip-version-check", "-r", "requirements.txt"], pyDir, "the Python samples (pip install -r requirements.txt)");
  writeFileSync(stamp, pyReq);
}
const pyFiles = readdirSync(pyDir).filter((f) => f.endsWith(".py")).sort();
// Every shown sample is among the files checked.
const pyMissing = [...used].filter((s) => s.startsWith("py:") && !pyFiles.includes(`${s.slice(3)}.py`));
if (pyMissing.length) fail(`shown but not checked by mypy: ${pyMissing.join(", ")}`);
run(path.join(venv, "bin/python"), ["-m", "mypy", "--strict", "--no-error-summary", "--cache-dir", path.join(venv, "mypy-cache"), ...pyFiles], pyDir, "the Python samples");
console.log(`samples: ${used.size} shown, all compile (ownsend ${npmPin}, ownsend-go ${goPin}, ownsend for Python ${pyPin})`);
