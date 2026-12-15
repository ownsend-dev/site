// Code blocks: every <pre data-lang="…" data-title="…"> becomes a panel with a title bar, a copy button and light
// syntax colouring. No dependencies; the page reads fine without this script (the <pre> stays a <pre>).
(() => {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // One pass, left to right: the first rule that matches at the cursor wins. Rules are per language.
  const RULES = {
    bash: [
      [/^#.*$/m, "c"], [/^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/, "s"], [/^(?:-{1,2}[A-Za-z][\w-]*)/, "f"],
      [/^\b(?:curl|export|npm|npx|wrangler|git|cd|echo)\b/, "k"], [/^\\$/m, "p"], [/^https?:\/\/\S+/, "u"],
    ],
    json: [
      [/^"(?:[^"\\]|\\.)*"(?=\s*:)/, "a"], [/^"(?:[^"\\]|\\.)*"/, "s"], [/^-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/, "n"],
      [/^\b(?:true|false|null)\b/, "k"], [/^…/, "p"],
    ],
    js: [
      [/^\/\/.*$/m, "c"], [/^\/\*[\s\S]*?\*\//, "c"], [/^`(?:[^`\\]|\\.)*`|^"(?:[^"\\]|\\.)*"|^'(?:[^'\\]|\\.)*'/, "s"],
      [/^\b(?:import|export|from|function|return|const|let|var|if|else|throw|new|typeof|for|of|in|try|catch|async|await)\b/, "k"],
      [/^\b(?:true|false|null|undefined)\b/, "k"], [/^-?\d+(?:\.\d+)?/, "n"], [/^[A-Za-z_$][\w$]*(?=\()/, "f"],
    ],
  };
  RULES.http = [[/^(?:GET|POST|PUT|PATCH|DELETE)\b/, "k"], [/^HTTP\/[\d.]+ \d{3}.*$/m, "c"], [/^[A-Za-z-]+(?=:)/m, "a"]];
  const highlight = (text, lang) => {
    const rules = RULES[lang]; if (!rules) return esc(text);
    let out = "", i = 0;
    while (i < text.length) {
      const rest = text.slice(i); let hit = null;
      for (const [re, cls] of rules) { const m = re.exec(rest); if (m && m.index === 0 && m[0]) { hit = [m[0], cls]; break; } }
      if (hit) { out += `<span class="t-${hit[1]}">${esc(hit[0])}</span>`; i += hit[0].length; }
      else { const m = /^[\s\S]*?(?=[#"'\-\\\w…]|https?:|$)/.exec(rest); const chunk = m && m[0] ? m[0] : rest[0]; out += esc(chunk); i += chunk.length; }
    }
    return out;
  };
  for (const pre of document.querySelectorAll("pre")) {
    const code = pre.querySelector("code") || pre;
    const text = code.textContent.replace(/\s+$/, "");
    const lang = pre.dataset.lang || "";
    const title = pre.dataset.title || "";
    const fig = document.createElement("figure"); fig.className = "code";
    const bar = document.createElement("figcaption");
    bar.innerHTML = `<span class="code-title">${esc(title)}</span><span class="code-lang">${esc(lang)}</span>`;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "code-copy"; btn.setAttribute("aria-label", "Copy to clipboard");
    const idle = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>Copy`;
    btn.innerHTML = idle;
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; btn.classList.add("done"); }
      catch { btn.textContent = "Select and copy"; }
      setTimeout(() => { btn.innerHTML = idle; btn.classList.remove("done"); }, 1600);
    });
    bar.append(btn);
    const next = document.createElement("pre"); next.innerHTML = `<code>${highlight(text, lang)}</code>`;
    for (const a of pre.attributes) if (a.name.startsWith("data-")) next.setAttribute(a.name, a.value);
    fig.append(bar, next);
    pre.replaceWith(fig);
  }
})();
