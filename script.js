"use strict";
/* You should not need to edit this file. Words, photos and poems are in content.js */
const $ = s => document.querySelector(s);
const app = $("#app");
const src = p => (window.ASSETS && window.ASSETS[p]) || p;
const photo = n => src(`assets/photos/photo-${n}.jpg`);
const flower = n => src(`assets/flowers/${n}.webp`);
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const wait = ms => new Promise(r => setTimeout(r, ms));

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function pic(url, cls, alt = "") {
  const i = el("img", cls);
  i.alt = alt; i.src = url; i.decoding = "async"; i.draggable = false;
  return i;
}
const press = (name, cls = "flower") => pic(flower(name), cls);

/* ---------- remember where she is, in case her phone reloads the page ---------- */
const memo = {
  get() { try { return JSON.parse(sessionStorage.getItem("place")); } catch (e) { return null; } },
  set(v) { try { sessionStorage.setItem("place", JSON.stringify(v)); } catch (e) {} }
};

/* ---------- sound: nothing plays before her first tap ---------- */
const audio = {};
let soundOn = true, unlocked = false;
for (const [k, p] of Object.entries(SOUNDS)) { const a = new Audio(src(p)); a.preload = "auto"; audio[k] = a; }
function unlock() {
  if (unlocked) return;
  unlocked = true;
  for (const a of Object.values(audio)) {
    a.muted = true;
    const p = a.play();
    const reset = () => { a.pause(); a.currentTime = 0; a.muted = !soundOn; };
    if (p) p.then(reset, () => { a.muted = !soundOn; }); else reset();
  }
}
function play(name) { const a = audio[name]; a.muted = !soundOn; try { a.currentTime = 0; const p = a.play(); if (p) p.catch(() => {}); } catch (e) {} }
function hush() { for (const a of Object.values(audio)) { a.pause(); } }
$("#sound").onclick = e => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? "Sound on" : "Sound off";
  e.currentTarget.setAttribute("aria-pressed", soundOn);
  for (const a of Object.values(audio)) a.muted = !soundOn;
};
document.addEventListener("click", unlock, { capture: true });

/* ---------- moving between pages ---------- */
let turn = 0;
async function show(build, { dark = false, over = false } = {}) {
  const mine = ++turn, old = app.firstElementChild;
  if (old) { old.classList.add("out"); await wait(calm ? 0 : 430); }
  if (mine !== turn) return false;
  document.body.classList.toggle("dark", dark);
  document.body.classList.toggle("over-photo", over);
  $('meta[name="theme-color"]').content = dark ? "#0f0a06" : over ? "#1d1812" : "#f1e8d6";
  const page = build();
  page.classList.add("page", "in");
  app.replaceChildren(page);
  scrollTo(0, 0);
  const h = page.querySelector("h1,h2,[data-focus]");
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  return true;
}

/* ---------- poetry ---------- */
function verse(n, how = "lines") {
  const lines = POEMS[n], p = el("p", `ur t-${how}` + (lines.filter(Boolean).length > 2 ? " long" : ""));
  p.lang = "ur"; p.dir = "rtl";
  let i = 0;
  lines.forEach(t => {
    if (!t) return p.append(el("span", "gap"));
    const s = el("span", "l", t); s.style.setProperty("--i", i++); p.append(s, " ");
  });
  return p;
}

/* ---------- photographs ---------- */
const viewer = $("#viewer");
function view(n) {
  viewer.querySelector("img").src = photo(n);
  viewer.querySelector("img").alt = PHOTOS[n].caption;
  viewer.querySelector("p").textContent = PHOTOS[n].caption;
  viewer.showModal ? viewer.showModal() : viewer.setAttribute("open", "");
}
viewer.onclick = () => viewer.close ? viewer.close() : viewer.removeAttribute("open");
function shot(n, cls) { const i = pic(photo(n), cls, PHOTOS[n].caption); i.onclick = () => view(n); return i; }
function polaroid(n, tilt = 0) {
  const f = el("figure", "pola"), ph = el("div", "ph");
  f.style.setProperty("--r", tilt + "deg");
  ph.append(shot(n, "develop"));
  f.append(ph, el("figcaption", "hand", PHOTOS[n].caption));
  return f;
}
const preload = list => list.forEach(u => { new Image().src = u; });

/* ---------- 1. opening ---------- */
function opening() {
  memo.set(null);
  show(() => {
    const s = el("section", "opening"), b = el("button", "btn", OPENING.button);
    b.onclick = () => question(0);
    s.append(press("cosmos"), el("h1", "", OPENING.line), b);
    return s;
  });
}

/* ---------- 2-4. questions ---------- */
function tidy(s) {
  return s.normalize("NFKC").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[يىئ]/g, "ی").replace(/ك/g, "ک").replace(/[ھهةۀۂ]/g, "ہ").replace(/آ/g, "ا")
    .replace(/[^\p{L}\p{N}]/gu, "");
}
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return row[b.length];
}
function isRight(q, typed) {
  const t = tidy(typed);
  if (!t) return false;
  return q.answers.some(a => {
    const w = tidy(a);
    if (t === w) return true;
    if (q.smallTypos && w.length > 5) return distance(t, w) <= 1;
    if (q.closeEnough) return 1 - distance(t, w) / Math.max(t.length, w.length) >= q.closeEnough;
    return false;
  });
}

function question(i) {
  if (i >= QUESTIONS.length) return between();
  memo.set({ q: i });
  if (i === QUESTIONS.length - 1) preload(JOURNAL.slice(0, 3).flatMap(s => (s.photos || []).map(photo)));
  const q = QUESTIONS[i];
  show(() => {
    const s = el("section", "question"), form = el("form", "answer"), row = el("div", "row");
    if (q.dots) {
      const d = el("div", "dots"); d.setAttribute("role", "img"); d.setAttribute("aria-label", "A long row of dots"); d.dataset.focus = "";
      [...q.dots].forEach((_, k) => { const x = el("i"); x.style.setProperty("--i", k); d.append(x); });
      s.append(d);
    } else s.append(el("h2", "", q.question));

    const input = el("input"), label = el("label", "", q.label), go = el("button", "btn", "Enter"), say = el("p", "say"), helps = el("div", "helps");
    input.id = "answer"; label.htmlFor = "answer"; input.type = "text"; input.dir = "auto"; input.autocomplete = "off"; input.spellcheck = false;
    input.setAttribute("autocapitalize", "off"); input.setAttribute("autocorrect", "off"); input.enterKeyHint = "go";
    say.setAttribute("role", "status");
    row.append(input, go); form.append(label, row); s.append(form, say, helps);

    if (q.hint) {
      const card = el("div", "hint"), b = el("button", "link", "Need a hint?");
      card.append(press(q.hint.flower, ""), el("span", "hand", q.hint.word)); card.hidden = true;
      card.firstChild.alt = "A dried, pressed flower";
      b.type = "button"; b.setAttribute("aria-expanded", "false");
      b.onclick = () => { card.hidden = !card.hidden; b.textContent = card.hidden ? "Need a hint?" : "Hide the hint"; b.setAttribute("aria-expanded", !card.hidden); if (!card.hidden) card.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
      helps.append(b); s.append(card);
    }
    let misses = 0, done = false;
    const onward = async () => {
      if (done) return; done = true;
      input.blur(); input.disabled = go.disabled = true;
      play("correct"); s.classList.add("right"); s.append(press(["head2", "head0", "head1"][i % 3], "bloom"));
      await wait(calm ? 500 : 1500); question(i + 1);
    };
    form.onsubmit = e => {
      e.preventDefault(); if (done) return;
      if (!tidy(input.value)) { say.textContent = "Write something first."; input.focus(); return; }
      if (isRight(q, input.value)) return onward();
      misses++;
      say.textContent = ["Not quite. Think about us.", "Not that one. Try again.", "Close your eyes and think again."][(misses - 1) % 3];
      row.classList.remove("wrong"); void row.offsetWidth; row.classList.add("wrong"); input.select();
      if (misses === TRIES_BEFORE_SKIP) {
        const skip = el("button", "link", "Let me through anyway"); skip.type = "button"; skip.onclick = onward; helps.append(skip);
      }
    };
    return s;
  });
}

/* ---------- 5. into the journal ---------- */
async function between() {
  memo.set({ j: 0 });
  const ok = await show(() => { const s = el("section", "between"); s.append(el("h2", "", JOURNAL_INTRO)); return s; });
  if (!ok) return;
  const mine = turn;
  await wait(3300);
  if (mine === turn) journal(0);
}

/* ---------- 6. the journal ---------- */
const LAYOUTS = {
  full(s, d) {
    const n = d.photos[0], words = el("div", "words"), bg = pic(photo(n), "bg"), ph = shot(n, "photo");
    ph.style.objectPosition = PHOTOS[n].focus || "50% 40%";
    words.append(el("p", "hand", PHOTOS[n].caption), verse(d.poem, d.text));
    s.append(bg, ph, words);
  },
  polaroid(s, d, i) {
    s.classList.toggle("flip", i % 4 === 1);
    s.append(polaroid(d.photos[0], i % 2 ? -2.2 : 1.8), verse(d.poem, d.text));
    if (d.flower) s.append(press(d.flower));
  },
  pair(s, d) {
    const two = el("div", "two"), ps = d.photos.map((n, k) => polaroid(n, k ? 2 : -2.4));
    two.append(...ps);
    const probe = ps[0].querySelector("img"), set = () => { const tall = probe.naturalHeight > probe.naturalWidth; two.classList.toggle("tall", tall); ps.forEach(p => p.classList.toggle("wide", !tall)); };
    probe.complete && probe.naturalWidth ? set() : probe.addEventListener("load", set);
    if (d.flower) s.append(press(d.flower));
    s.append(two, verse(d.poem, d.text));
  },
  card(s, d) {
    const p = el("div", "paper"), c = el("div", "clip"), n = d.photos[0];
    c.append(shot(n, "develop")); p.append(c, el("p", "hand", PHOTOS[n].caption), verse(d.poem, d.text));
    if (d.flower) p.append(press(d.flower));
    s.append(el("div", "spread-top"), p);
  },
  film(s, d) {
    const f = el("div", "strip");
    d.photos.forEach(n => { const g = el("figure"), h = el("div", "frame"); h.append(shot(n, "develop")); g.append(h, el("figcaption", "hand", PHOTOS[n].caption)); f.append(g); });
    s.append(f, verse(d.poem, d.text));
  },
  note(s, d) {
    const sh = el("div", "sheet"), ul = el("ul"), t = el("div", "tape");
    t.style.cssText = "left:50%;top:-13px;transform:translateX(-50%) rotate(-3deg)";
    d.list.forEach((x, k) => { const li = el("li", "", x); li.style.setProperty("--i", k); ul.append(li); });
    sh.append(t, el("h2", "", d.title), ul, el("p", "", d.end));
    if (d.flower) sh.append(press(d.flower));
    s.append(sh);
  },
  reveal(s, d) {
    const b = el("button", "tap"), v = verse(d.poem, "tap"), lines = [...v.querySelectorAll(".l")], cue = el("p", "cue", "Tap to read, one line at a time."), words = el("div", "words");
    lines.at(-1).classList.add("last");
    let k = 0;
    b.type = "button"; b.append(v); b.setAttribute("aria-label", "Show the next line");
    const next = async () => {
      if (k >= lines.length) return;
      lines[k++].classList.add("on");
      cue.textContent = k < lines.length ? "Tap again." : "";
      if (k === lines.length) { await wait(1300); if (!s.isConnected) return; b.removeAttribute("aria-label"); const p = polaroid(d.photos[0], -2); s.append(p); p.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    };
    s.onclick = e => { if (!e.target.closest(".pola")) next(); };
    words.append(b, cue); s.append(words);
  }
};

function journal(i) {
  if (i >= JOURNAL.length) return oneLast();
  memo.set({ j: i });
  const d = JOURNAL[i];
  preload([1, 2].flatMap(k => (JOURNAL[i + k]?.photos || []).map(photo)));
  if (i > JOURNAL.length - 6) preload([src("assets/cake-lit.jpg"), src("assets/cake-out.jpg")]);
  show(() => {
    const page = el("section", "journal"), s = el("div", `spread s-${d.layout}`), nav = el("nav", "nav");
    page.setAttribute("aria-label", `Page ${i + 1} of ${JOURNAL.length}`); s.dataset.focus = "";
    LAYOUTS[d.layout](s, d, i);
    const back = el("button", "prev", "Back"), next = el("button", "next", "Next");
    back.style.visibility = i ? "" : "hidden";
    back.onclick = () => journal(i - 1); next.onclick = () => journal(i + 1);
    nav.append(back, el("span", "", `${i + 1} of ${JOURNAL.length}`), next);
    let x0 = null, y0 = 0;
    page.addEventListener("touchstart", e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    page.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) dx < 0 ? journal(i + 1) : i && journal(i - 1);
    }, { passive: true });
    page.append(s, nav);
    return page;
  }, { over: d.layout === "full" });
}
document.addEventListener("keydown", e => {
  if (viewer.open || !app.querySelector(".journal")) return;
  if (e.key === "ArrowRight") app.querySelector(".next").click();
  if (e.key === "ArrowLeft") { const b = app.querySelector(".prev"); if (b.style.visibility !== "hidden") b.click(); }
});

/* ---------- 7-9. the last page ---------- */
async function oneLast() {
  memo.set({ end: 1 });
  const ok = await show(() => { const s = el("section", "between"); s.append(el("h2", "", ENDING.before)); return s; }, { dark: true });
  if (!ok) return;
  const mine = turn;
  await wait(3400);
  if (mine === turn) cake();
}

const FLAMES = [[61.37, 20.52], [54.95, 19.69], [45.14, 21.43], [38.65, 19.92], [40.5, 20.38], [49.95, 21.62], [59.44, 19.61]];
function cake() {
  show(() => {
    const s = el("section", "cake"), box = el("div", "box"), b = el("button", "btn", ENDING.button);
    box.append(pic(src("assets/cake-out.jpg"), "unlit", "A two-tier cream cake covered in pressed flowers, with seven lit candles"), pic(src("assets/cake-lit.jpg"), "lit"));
    FLAMES.forEach(([x, y], i) => { const f = el("div", "flame"); f.style.cssText = `left:${x}%;top:${y}%;--i:${i}`; f.append(el("u"), el("b"), el("i")); box.append(f); });
    b.onclick = async () => {
      b.disabled = true; box.classList.add("blown"); play("blow");
      const mine = turn;
      await wait(calm ? 700 : 2500);
      if (mine === turn) party();
    };
    s.append(box, el("h2", "", ENDING.wish), b);
    return s;
  }, { dark: true });
}

/* ---------- 10-14. the reveal ---------- */
let verseTimer;
async function party() {
  play("celebration"); confetti(); drift();
  await show(() => {
    const p = el("section", "party"), hero = el("header", "hero"), line = el("p", "line", ENDING.line);
    hero.append(el("h1", "", ENDING.title), polaroid(ENDING.photo, -2.4), line);

    const vs = el("section", "verses"), all = ENDING.poems.map(n => verse(n, "write")); let k = 0;
    vs.append(...all);
    clearInterval(verseTimer);
    const begin = new IntersectionObserver(es => {        // the first poem is written when she reaches it
      if (!es.some(e => e.isIntersecting)) return;
      begin.disconnect(); all[0].classList.add("on");
      verseTimer = setInterval(() => { if (!vs.isConnected) return clearInterval(verseTimer); all[k].classList.remove("on"); k = (k + 1) % all.length; all[k].classList.add("on"); }, 7600);
    }, { threshold: .35 });
    begin.observe(vs);
    p.append(hero, vs);

    if (PERSONAL_MESSAGE.length) {
      const l = el("section", "letter"), sh = el("div", "sheet");
      PERSONAL_MESSAGE.forEach(t => { const x = el("p", "", t); if (/^[^A-Za-z]*[\u0600-\u06FF]/.test(t)) { x.dir = "rtl"; x.lang = "ur"; } sh.append(x); });
      sh.append(el("p", "hand", SIGNED_BY), press("rose")); l.append(sh); p.append(l);
    }

    const wall = el("section", "wall"), cols = el("div", "cols"), names = Object.keys(PHOTOS), gap = Math.floor(names.length / (ENDING.collagePoems.length + 1));
    names.forEach((n, i) => {
      const f = el("figure", "pola see"), b = el("button"), img = pic(photo(n), "", PHOTOS[n].caption);
      f.style.setProperty("--r", [-1.6, 1.2, .6, -1, 1.9][i % 5] + "deg");
      b.onclick = () => view(n); b.append(img); f.append(b, el("figcaption", "hand", PHOTOS[n].caption)); cols.append(f);
      const at = (i + 1) / gap - 1;
      if (Number.isInteger(at) && ENDING.collagePoems[at]) { const v = verse(ENDING.collagePoems[at], "still"); v.classList.add("see"); cols.append(v); }
    });
    const end = el("div", "end"), again = el("button", "btn", ENDING.replay);
    again.onclick = replay; end.append(again); wall.append(cols, end); p.append(wall);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { rootMargin: "80px" });
    cols.querySelectorAll(".see").forEach(x => io.observe(x));
    return p;
  }, { dark: true });
}
function replay() { hush(); clearInterval(verseTimer); $("#drift").replaceChildren(); stopConfetti(); opening(); }

function drift() {
  if (calm) return;
  $("#drift").replaceChildren(...["head0", "head2", "head1", "head0", "head2", "head1"].map((n, i) => {
    const f = press(n, ""); f.style.cssText = `left:${[6, 82, 34, 92, 18, 62][i]}%;--w:${[34, 26, 22, 38, 24, 30][i]}px;--d:${17 + i * 2.6}s;--wait:${i * 2.7}s;--x:${i % 2 ? -46 : 52}px`; return f;
  }));
}
let confettiOn = 0;
function stopConfetti() { confettiOn++; const c = $("#confetti"); c.getContext("2d").clearRect(0, 0, c.width, c.height); }
function confetti() {
  if (calm) return;
  const id = ++confettiOn, c = $("#confetti"), x = c.getContext("2d"), d = Math.min(devicePixelRatio || 1, 2), W = c.width = innerWidth * d, H = c.height = innerHeight * d;
  const col = ["#f3e4bd", "#c99a45", "#8b8f5e", "#a5644f", "#fbf7ee", "#d9b877"];
  const make = (i, burst) => { const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = (9 + Math.random() * 15) * d;
    return burst ? { x: W / 2, y: H * .62, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.25 } : { x: Math.random() * W, y: -Math.random() * H * 1.3 - 20, vx: 0, vy: (1.4 + Math.random() * 2) * d }; };
  const p = Array.from({ length: 190 }, (_, i) => ({ ...make(i, i < 110), s: (5 + Math.random() * 7) * d, r: Math.random() * 6.3, w: (Math.random() - .5) * .2, c: col[i % col.length], petal: i % 3 === 0, late: i >= 110 }));
  const t0 = performance.now();
  (function frame(t) {
    if (id !== confettiOn) return;
    x.clearRect(0, 0, W, H);
    p.forEach(q => {
      if (!q.late || q.vx) { q.vx *= .985; q.vy = Math.min(q.vy + .3 * d, 3.2 * d); }
      q.x += q.vx + Math.sin(q.r) * .6 * d; q.y += q.vy; q.r += q.w;
      x.save(); x.translate(q.x, q.y); x.rotate(q.r); x.scale(1, .25 + .75 * Math.abs(Math.cos(q.r * 1.6))); x.fillStyle = q.c;
      if (q.petal) { x.beginPath(); x.ellipse(0, 0, q.s * .75, q.s * .42, 0, 0, 7); x.fill(); } else x.fillRect(-q.s / 2, -q.s / 3.4, q.s, q.s * .58);
      x.restore();
    });
    if (t - t0 < 12000) requestAnimationFrame(frame); else x.clearRect(0, 0, W, H);
  })(t0);
}

/* ---------- begin ---------- */
(function begin() {
  const at = memo.get();
  if (at && at.q != null) question(at.q);
  else if (at && at.j != null) journal(at.j);
  else if (at && at.end) cake();
  else opening();
})();
