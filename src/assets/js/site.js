// Hero movie: pause control (WCAG 2.2.2), and respect reduced-motion settings
const hero = document.querySelector(".hero video");
const pause = document.querySelector(".hero .pause");
if (hero && pause) {
  const setState = (paused) => {
    pause.textContent = paused ? "Play movie" : "Pause movie";
    pause.setAttribute("aria-pressed", String(paused));
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    hero.pause();
    hero.removeAttribute("autoplay");
    setState(true);
  }
  pause.addEventListener("click", () => {
    if (hero.paused) { hero.play(); setState(false); } else { hero.pause(); setState(true); }
  });
}

// People: filter by expertise
const abtns = [...document.querySelectorAll(".finder [data-area]")];
if (abtns.length) {
  const people = [...document.querySelectorAll(".pgroup .person")];
  abtns.forEach((b) => b.addEventListener("click", () => {
    const a = b.dataset.area;
    abtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    let n = 0;
    people.forEach((li) => { const ok = !a || li.dataset.areas.split(" ").includes(a); li.hidden = !ok; if (ok) n++; });
    document.querySelectorAll(".pgroup").forEach((g) => { g.hidden = ![...g.querySelectorAll(".person")].some((li) => !li.hidden); });
    const note = document.getElementById("areanote");
    note.hidden = !a;
    note.textContent = a ? `${n} ${n === 1 ? "person" : "people"} in ${b.textContent}.` : "";
  }));
  const pick = new URLSearchParams(location.search).get("area");
  const pb = pick && abtns.find((x) => x.dataset.area === pick);
  if (pb) pb.click();
}

// Publications: search, topic and year filters
const plist = document.querySelector(".publist");
if (plist) {
  const items = [...plist.children];
  const q = document.getElementById("pubq"), yr = document.getElementById("pubyear");
  const tsel = document.getElementById("pubtopic");
  let topic = "", abs = null;
  // Abstracts are searched but not shown; fetched only once someone types
  const loadAbs = () => {
    if (abs || !plist.dataset.abstracts) return;
    abs = {};
    fetch(plist.dataset.abstracts).then((r) => r.ok ? r.json() : {}).then((d) => { abs = d; run(); }).catch(() => {});
  };
  const run = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    items.forEach((li) => {
      const text = (li.textContent + " " + ((abs && abs[li.dataset.n]) || "")).toLowerCase();
      const ok = (!topic || li.dataset.tags.split(" ").includes(topic))
        && (!yr.value || li.dataset.year === yr.value)
        && words.every((w) => text.includes(w));
      li.hidden = !ok; if (ok) n++;
    });
    document.getElementById("pubn").textContent = n;
    document.getElementById("pubnone").hidden = n > 0;
  };
  q.addEventListener("input", () => { loadAbs(); run(); }); yr.addEventListener("change", run);
  tsel.addEventListener("change", () => { topic = tsel.value; run(); });
  // Clicking a topic label on a paper picks that topic
  plist.addEventListener("click", (e) => {
    const t = e.target.closest(".ptags button");
    if (t) { tsel.value = t.dataset.t; topic = t.dataset.t; run(); tsel.scrollIntoView({ block: "center" }); }
  });
  // Allow links such as /publications/?topic=flim
  const qs = new URLSearchParams(location.search);
  if (qs.get("q")) { q.value = qs.get("q"); loadAbs(); run(); }
  const want = qs.get("topic");
  if (want && [...tsel.options].some((o) => o.value === want)) { tsel.value = want; topic = want; run(); }
}

// Play inline movies only while they are on screen (saves data); none if reduced motion is requested
const initLazy = (root) => {
  const lazy = [...root.querySelectorAll("video[data-lazyplay]")];
  if (!lazy.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) {
    lazy.forEach((v) => { v.controls = true; v.preload = "metadata"; });
  } else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.play().catch(() => { v.controls = true; }); } else { v.pause(); }
    }), { rootMargin: "200px" });
    lazy.forEach((v) => io.observe(v));
  }
};
initLazy(document);

// Seen in our lab: fade between examples, dots to jump, swipe on phones, pause on hover, focus or the button
document.querySelectorAll("[data-showcase]").forEach((box) => {
  const slides = [...box.querySelectorAll(".slide")], dots = [...box.querySelectorAll(".dots button")], pp = box.querySelector(".playpause");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, timer = null, held = false, stopped = still, inView = false;
  // if the browser refuses to play (reduced motion, low-power mode), show the controls so a tap starts the movie
  const media = (n, play) => { const v = slides[n].querySelector("video"); if (!v) return; if (play && !still) { v.play().catch(() => { v.controls = true; }); } else { v.pause(); if (still) v.controls = true; } };
  // only the first picture loads with the page; each later one loads just before its turn
  const css = document.querySelector('link[rel=stylesheet][href*="assets/css/"]');
  const base = css ? css.href.split("assets/css/")[0] : location.origin + "/";
  const hydrate = (n) => { slides[n % slides.length].querySelectorAll("[data-src],[data-poster]").forEach((m) => {
    if (m.dataset.src) { m.src = new URL(m.dataset.src, base).href; m.removeAttribute("data-src"); }
    if (m.dataset.poster) { m.poster = new URL(m.dataset.poster, base).href; m.removeAttribute("data-poster"); }
  }); };
  const show = (n) => {
    media(i, false);
    slides[i].classList.remove("on"); slides[i].setAttribute("aria-hidden", "true"); dots[i].removeAttribute("aria-current");
    i = (n + slides.length) % slides.length;
    slides[i].classList.add("on"); slides[i].removeAttribute("aria-hidden"); dots[i].setAttribute("aria-current", "true");
    hydrate(i); hydrate(i + 1);
    const row = dots[i].parentElement; if (row.scrollWidth > row.clientWidth) row.scrollLeft = dots[i].offsetLeft - row.offsetLeft - 24;
    if (inView) media(i, true);
  };
  const run = () => { clearInterval(timer); timer = null; if (!stopped && !held && inView) timer = setInterval(() => show(i + 1), box.classList.contains("scaleshow") ? 8000 : 6000); };
  const setStopped = (s) => { stopped = s; pp.setAttribute("aria-label", s ? "Play the slideshow" : "Pause the slideshow"); pp.firstElementChild.textContent = s ? "▶" : "❚❚"; run(); };
  setStopped(stopped);
  // links such as /research/#scale-cell open that slide
  const want = location.hash && slides.findIndex((s) => "#" + s.id === location.hash);
  if (want > 0) show(want);
  dots.forEach((d, n) => d.addEventListener("click", () => { show(n); run(); }));
  pp.addEventListener("click", () => setStopped(!stopped));
  box.addEventListener("mouseenter", () => { held = true; run(); });
  box.addEventListener("mouseleave", () => { held = false; run(); });
  box.addEventListener("focusin", () => { if (box.querySelector(":focus-visible")) { held = true; run(); } });
  box.addEventListener("focusout", () => { held = false; run(); });
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); run(); } });
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { inView = es[0].isIntersecting; if (inView) hydrate(i + 1); media(i, inView); run(); }).observe(box);
  else { inView = true; media(i, true); run(); }
});

// People: links such as /people/#anmin-li land on that card, even if pictures above it load late
if (location.hash.length > 1) {
  const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (t && t.classList.contains("person")) addEventListener("load", () => t.scrollIntoView({ block: "center" }));
}

// Section tab bars stick just under the main menu: track the menu's height
(() => {
  const hdr = document.querySelector("header.group");
  if (!hdr) return;
  const set = () => document.documentElement.style.setProperty("--hdr", hdr.offsetHeight + "px");
  set(); addEventListener("resize", set);
})();

// News: older stories are folded away behind a button (and opened if a link points at one)
(() => {
  const box = document.getElementById("older-news");
  const btn = document.querySelector(".morenews button");
  if (!box || !btn) return;
  const open = () => { box.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.parentElement.hidden = true; };
  btn.addEventListener("click", () => { open(); const first = box.querySelector("a"); if (first) first.focus(); });
  const h = location.hash.slice(1);
  if (h && (h === "older-news" || box.querySelector('[id="' + CSS.escape(h) + '"]'))) { open(); const el = document.getElementById(h); if (el) el.scrollIntoView(); }
})();

// Section tabs switch in place: only the content below the tab bar changes, so the banner
// movie above it keeps running and the page does not jump. Plain links still work without this.
(() => {
  const bar = document.querySelector(".contacttabs");
  const main = document.getElementById("main");
  if (!bar || !main || !window.fetch || !window.history.pushState || !window.DOMParser) return;
  const hdr = () => (document.querySelector("header.group") || {}).offsetHeight || 0;
  const barTop = () => { const prev = bar.previousElementSibling; return prev ? prev.getBoundingClientRect().bottom + scrollY : 0; };
  const swap = (url, push, kbd) => fetch(url).then((r) => { if (!r.ok) throw r; return r.text(); }).then((html) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const nbar = doc.querySelector("#main .contacttabs");
    if (!nbar || nbar.getAttribute("aria-label") !== bar.getAttribute("aria-label")) throw 0;
    const stuck = scrollY >= barTop() - hdr() - 2;
    while (bar.nextSibling) bar.nextSibling.remove();
    let n = nbar.nextSibling;
    while (n) { const next = n.nextSibling; main.appendChild(document.importNode(n, true)); n = next; }
    bar.querySelector("ul").innerHTML = nbar.querySelector("ul").innerHTML;
    document.title = doc.title;
    const desc = doc.querySelector('meta[name="description"]'), mine = document.querySelector('meta[name="description"]');
    if (desc && mine) mine.content = desc.content;
    if (push) history.pushState({ tabs: true }, "", url);
    if (stuck) scrollTo(0, barTop() - hdr());
    initLazy(main);
    // keyboard users continue in the new content; mouse and touch users keep no focus ring
    const h = main.querySelector("h1, h2");
    if (h && kbd) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }).catch(() => { location.href = url; });
  history.replaceState({ tabs: true }, "");
  bar.addEventListener("click", (ev) => {
    const a = ev.target.closest("ul a");
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey || ev.button) return;
    ev.preventDefault();
    if (a.getAttribute("aria-current") === "page") return;
    swap(a.href, true, ev.detail === 0);
    a.blur();
  }, true);
  addEventListener("popstate", (ev) => { if (ev.state && ev.state.tabs) swap(location.href, false); });
})();
