// The landing page's behaviour (the phone menu is chrome.js): the tabs (API example; dashboard screens on a phone), the
// dashboard walked through by its marked spots, the copy button,
// a screenshot at full size, the month's cost worked out, and the micro-motion.
// Without this script (disabled, or failed to load: index.html then puts back .no-js) the page is complete: every
// animated element is shown in its final state, and every screenshot and every API example is shown.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tabs: the dashboard's screens, and the API example's fetch, curl and SDKs. Each list switches its own panels.
  for (const list of document.querySelectorAll('[role="tablist"]')) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).classList.toggle("shown", on);
      }
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(t));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        select(next); next.focus();
      });
    });
  }
  // The dashboard walked through: a marked spot opens the screen its control leads to, by way of that screen's tab,
  // so the two never disagree. The other pictures are fetched once the pointer or the keyboard reaches the first one.
  const shots = document.querySelector(".shots");
  if (shots) {
    const warm = () => { for (const img of shots.querySelectorAll("img")) img.loading = "eager"; };
    shots.addEventListener("pointerenter", warm, { once: true });
    shots.addEventListener("focusin", warm, { once: true });
    for (const spot of shots.querySelectorAll(".spot")) {
      spot.addEventListener("click", () => {
        const panel = document.getElementById(spot.dataset.go);
        shots.classList.add("walked");
        document.getElementById(panel.getAttribute("aria-labelledby")).click();
        panel.focus({ preventScroll: true });
      });
    }
    // The spots start to pulse when the picture is in view, not while it is still below the fold.
    if ("IntersectionObserver" in window) {
      const seen = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect(); shots.classList.add("seen");
      }, { threshold: 0.4 });
      seen.observe(shots);
    } else shots.classList.add("seen");
  }

  // The API example's copy button.
  const copy = document.querySelector(".bar .copy");
  copy.addEventListener("click", async () => {
    const pre = document.querySelector(".code.shown pre");
    const text = [...pre.childNodes].filter((n) => !(n.classList && n.classList.contains("reply"))).map((n) => n.textContent).join("").trimEnd();
    try { await navigator.clipboard.writeText(text); copy.textContent = "Copied"; } catch { copy.textContent = "Select and copy"; }
    setTimeout(() => { copy.textContent = "Copy"; }, 1600);
  });

  // A screenshot at full size, in a dialog. On a phone the link opens the picture itself, where it can be pinched.
  const zoom = document.getElementById("zoom");
  if (zoom && zoom.showModal) {
    const big = zoom.querySelector("img"), cap = zoom.querySelector(".zoom-cap");
    for (const a of document.querySelectorAll("a.zoom")) {
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const img = a.querySelector("img");
        // The pictures are taken at twice the pixels: shown at the size the dashboard has on a screen.
        big.src = a.href; big.alt = img.alt; big.style.width = `${img.getAttribute("width") / 2}px`;
        cap.textContent = a.closest("figure").querySelector("figcaption").textContent;
        zoom.showModal();
        // On a phone the picture opens past the dashboard's sidebar (232 of its 1440 pixels), on the screen's own content.
        zoom.querySelector(".zoom-scroll").scrollTo(matchMedia("(max-width: 700px)").matches ? 232 : 0, 0);
      });
    }
    // Browsers without closedby (Safari): a click on the backdrop lands on the dialog itself, outside its box.
    if (!("closedBy" in HTMLDialogElement.prototype)) zoom.addEventListener("click", (e) => {
      if (e.target !== zoom) return;
      const r = zoom.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) zoom.close();
    });
  }

  // The month worked out. The slider walks these volumes, so the small ones are not squeezed into its first inch.
  const volume = document.getElementById("calc-volume"), paid = document.getElementById("calc-paid");
  if (volume && paid) {
    const STEPS = [1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 30000, 50000, 75000, 100000, 150000, 200000, 300000, 500000];
    const INCLUDED = 3000, PER_THOUSAND = 0.35, PLAN = 5;
    const n = (x) => x.toLocaleString("en-US");
    const usd = (x) => { const c = Math.round(x * 100); return c % 100 ? `$${(c / 100).toFixed(2)}` : `$${c / 100}`; };
    const out = (id, text) => { document.getElementById(id).textContent = text; };
    const work = () => {
      const count = STEPS[volume.value], extra = Math.max(0, count - INCLUDED), sending = extra / 1000 * PER_THOUSAND;
      volume.setAttribute("aria-valuetext", `${n(count)} emails a month`);
      out("calc-volume-out", n(count));
      out("calc-what", paid.checked ? "Added to your Cloudflare bill" : "Cloudflare's bill for the month");
      out("calc-total", usd((paid.checked ? 0 : PLAN) + sending));
      const beyond = extra ? `${usd(sending)} for the ${n(extra)} emails beyond the ${n(INCLUDED)} included` : `all inside the ${n(INCLUDED)} emails included`;
      out("calc-parts", paid.checked ? (extra ? beyond : `Nothing: ${beyond}`) : `${usd(PLAN)} plan${extra ? " + " : ", "}${beyond}`);
    };
    volume.addEventListener("input", work); paid.addEventListener("change", work); work();
  }

  if (still) return;

  // The envelope plays its delivery: each hop arrives, delivery takes longer than the hand-off, the postmark lands.
  const env = document.querySelector(".envelope");
  const hops = [...env.querySelectorAll(".hop")], postmark = env.querySelector(".postmark"), replay = env.querySelector(".replay");
  const gaps = [350, 420, 900, 380];
  let timers = [];
  // The replay button stays visible (and focused) once shown; it is hidden only before the first delivery ends.
  const deliver = () => {
    timers.forEach(clearTimeout); timers = [];
    hops.forEach((h) => h.classList.remove("on")); postmark.classList.remove("on");
    let t = 250;
    hops.forEach((h, i) => { t += gaps[i]; timers.push(setTimeout(() => h.classList.add("on"), t)); });
    timers.push(setTimeout(() => { postmark.classList.add("on"); env.classList.remove("thud"); void env.offsetWidth; env.classList.add("thud"); }, t + 450));
    timers.push(setTimeout(() => replay.classList.add("on"), t + 1100));
  };
  replay.addEventListener("click", deliver);
  deliver();

  // Once in view, the example request gets its reply.
  const pres = document.querySelectorAll(".code pre");
  if (!("IntersectionObserver" in window)) { pres.forEach((el) => el.classList.add("ran")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      setTimeout(() => e.target.classList.add("ran"), 900);
    }
  }, { threshold: 0.35 });
  pres.forEach((el) => io.observe(el));
})();
