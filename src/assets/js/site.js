// Home: highlight the menu item of the section in view
const secs = [...document.querySelectorAll("main section.sec[id]")];
if (secs.length) {
  const links = [...document.querySelectorAll("nav.main a[data-sec]")];
  const mark = (id) => links.forEach((a) => { if (a.dataset.sec === id) { a.setAttribute("aria-current", "true"); const n = a.parentElement.closest("nav") || a.parentElement; if (n.scrollWidth > n.clientWidth) { const l = a.offsetLeft - n.offsetLeft; if (l < n.scrollLeft || l + a.offsetWidth > n.scrollLeft + n.clientWidth) n.scrollLeft = l - 8; } } else a.removeAttribute("aria-current"); });
  // the section whose top has passed 40% of the screen is the current one (none while the hero is in view)
  let last = null, busy = false;
  const update = () => {
    busy = false;
    const line = innerHeight * 0.4;
    let id = null;
    secs.forEach((s) => { if (s.getBoundingClientRect().top <= line) id = s.id; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = secs[secs.length - 1].id;
    if (id !== last) { last = id; if (id) mark(id); else links.forEach((a) => a.removeAttribute("aria-current")); }
  };
  addEventListener("scroll", () => { if (!busy) { busy = true; requestAnimationFrame(update); } }, { passive: true });
  update();
  links.forEach((a) => a.addEventListener("click", (e) => {
    const t = document.getElementById(a.dataset.sec);
    if (t) {
      e.preventDefault();
      const top = t.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
      window.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      try { history.replaceState(null, "", "#" + a.dataset.sec); } catch (_) {}
      mark(a.dataset.sec);
    }
  }));
}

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
    note.textContent = a ? `${n} ${n === 1 ? "person" : "people"} in ${b.textContent}. Not everyone has listed their expertise yet, so choose Everyone to see the whole group.` : "";
  }));
  const pick = new URLSearchParams(location.search).get("area");
  const pb = pick && abtns.find((x) => x.dataset.area === pick);
  if (pb) pb.click();
}

// Research: scale explorer tabs
const tabs = [...document.querySelectorAll('.scale [role="tab"]')];
const selectTab = (t) => {
  tabs.forEach((x) => {
    const on = x === t;
    x.setAttribute("aria-selected", String(on));
    x.tabIndex = on ? 0 : -1;
    document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
  });
};
tabs.forEach((t, i) => {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; selectTab(n); n.focus(); }
  });
});

// Links such as /research/#panel-cell open that scale
if (tabs.length && location.hash.startsWith("#panel-")) {
  const t = tabs.find((x) => "#" + x.getAttribute("aria-controls") === location.hash);
  if (t) { selectTab(t); t.scrollIntoView({ block: "start" }); }
}

// Research: project filters
const fbtns = [...document.querySelectorAll(".filters button")];
fbtns.forEach((b) => b.addEventListener("click", () => {
  fbtns.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  document.querySelectorAll(".proj").forEach((c) => {
    c.hidden = b.dataset.f !== "all" && !c.dataset.tags.split(" ").includes(b.dataset.f);
  });
}));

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
  const media = (n, play) => { const v = slides[n].querySelector("video"); if (!v) return; if (play && !still) { v.play().catch(() => {}); } else v.pause(); };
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
