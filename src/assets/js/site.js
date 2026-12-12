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

// Software banner: pause the panning code image
const pan = document.querySelector(".codepan"), panBtn = document.querySelector(".pan-pause");
if (pan && panBtn) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) panBtn.hidden = true;
  panBtn.addEventListener("click", () => {
    const p = pan.classList.toggle("paused");
    panBtn.textContent = p ? "Play animation" : "Pause animation";
    panBtn.setAttribute("aria-pressed", String(p));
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
const lazy = [...document.querySelectorAll("video[data-lazyplay]")];
if (lazy.length) {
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
}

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

// Section tabs: when the tab bar is stuck under the menu and you switch tab,
// open the other page with the tab bar at the top, instead of back at the banner.
(() => {
  const bar = document.querySelector(".contacttabs");
  if (!bar) return;
  const hdr = () => (document.querySelector("header.group") || {}).offsetHeight || 0;
  // where the bar sits before it sticks: just below the banner above it
  const staticTop = () => { const prev = bar.previousElementSibling; return prev ? prev.getBoundingClientRect().bottom + scrollY : 0; };
  try {
    if (sessionStorage.getItem("keepTabs")) {
      sessionStorage.removeItem("keepTabs");
      if (!location.hash) { const y = staticTop() - hdr(); addEventListener("load", () => scrollTo(0, y)); scrollTo(0, y); }
    }
  } catch (e) {}
  bar.addEventListener("click", (ev) => {
    const a = ev.target.closest("ul a");
    if (!a) return;
    // stuck = the page is scrolled past the bar's own place
    if (scrollY >= staticTop() - hdr() - 2) { try { sessionStorage.setItem("keepTabs", "1"); } catch (e) {} }
  });
})();

// Shared banner movie: when you switch tab (Technology/Software, the Contact tabs),
// carry on from where it was instead of starting again.
(() => {
  const bar = document.querySelector(".contacttabs");
  const vid = document.querySelector(".hero video");
  if (!bar || !vid) return;
  const name = () => { const s = vid.currentSrc || (vid.querySelector("source") || {}).src || ""; return s.split("/").pop(); };
  bar.addEventListener("click", (ev) => {
    if (!ev.target.closest("ul a")) return;
    try { sessionStorage.setItem("bannerTime", JSON.stringify({ f: name(), t: vid.currentTime, p: vid.paused, at: Date.now() })); } catch (e) {}
  });
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem("bannerTime") || "null"); sessionStorage.removeItem("bannerTime"); } catch (e) {}
  if (!saved || Date.now() - saved.at > 60000) return;
  const resume = () => {
    if (name() !== saved.f || !vid.duration) return;
    let t = saved.t + (saved.p ? 0 : (Date.now() - saved.at) / 1000);
    vid.currentTime = t % vid.duration;
  };
  if (saved.p) {
    // it was paused: keep it paused on the new page
    const hold = () => { vid.pause(); const btn = document.querySelector(".hero .pause"); if (btn) { btn.textContent = "Play movie"; btn.setAttribute("aria-pressed", "true"); } };
    vid.removeAttribute("autoplay"); hold();
    vid.addEventListener("play", hold, { once: true });
    const btn = document.querySelector(".hero .pause");
    if (btn) btn.addEventListener("click", () => vid.removeEventListener("play", hold), { capture: true, once: true });
  }
  if (vid.readyState >= 1) resume(); else vid.addEventListener("loadedmetadata", resume, { once: true });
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
