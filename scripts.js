/* Portfolio interactions. GSAP adds the big moments; everything works without it. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const move = !calm && !!(window.gsap && window.ScrollTrigger);

  /* ---------- Demo player: one engine for every flow ---------- */
  const players = new Map();
  $$("[data-demo]").forEach((root) => {
    const btns = $$(".steps button", root);
    const say = $(".say", root);
    const play = $(".play", root);
    const timed = $$("[data-on],[data-off],[data-only]", root);
    const at = $$("[data-at]", root);
    const from = $$("[data-from]", root);
    const stream = $("[data-stream]", root);
    const words = stream ? stream.textContent.split(" ") : [];
    let step = btns.length, timer = 0, typing = 0, running = false, touched = false;

    const type = () => {
      clearInterval(typing);
      if (!stream) return;
      if (calm || step !== Number(stream.dataset.stream)) { stream.textContent = words.join(" "); return; }
      let n = 0;
      typing = setInterval(() => { n += 1; stream.textContent = words.slice(0, n).join(" "); if (n >= words.length) clearInterval(typing); }, 90);
    };
    const show = (n) => {
      step = n;
      root.dataset.step = n;
      root.style.setProperty("--p", n / btns.length);
      root.style.setProperty("--q", btns.length > 1 ? (n - 1) / (btns.length - 1) : 1);
      timed.forEach((e) => {
        const d = e.dataset;
        e.classList.toggle("hid", d.only ? Number(d.only) !== n : (d.on && n < d.on) || (d.off && n >= d.off) ? true : false);
      });
      at.forEach((e) => { e.classList.toggle("past", n >= e.dataset.at); e.classList.toggle("cur", n === Number(e.dataset.at)); });
      from.forEach((e) => e.classList.toggle("seen", n >= e.dataset.from));
      btns.forEach((b, i) => (i + 1 === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      const b = btns[n - 1];
      if (!calm && say.animate && say.textContent) say.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2,0.8,0.2,1)" });
      say.textContent = (root.dataset.q === "bad" && b.dataset.sayBad) || b.dataset.say;
      type();
    };
    const stop = () => { clearTimeout(timer); running = false; play.textContent = step === btns.length ? "Replay" : "Play"; };
    const wait = () => 1500 + say.textContent.length * 16;
    const run = () => {
      timer = setTimeout(() => {
        if (step < btns.length) { show(step + 1); if (step < btns.length) return run(); }
        stop();
      }, wait());
    };
    const start = (n = 1) => { clearTimeout(timer); running = true; play.textContent = "Pause"; show(n); run(); };
    const user = () => { touched = true; say.setAttribute("aria-live", "polite"); };

    play.addEventListener("click", () => { user(); if (running) stop(); else start(step < btns.length ? step + 1 : 1); });
    btns.forEach((b, i) => b.addEventListener("click", () => { user(); show(i + 1); stop(); }));
    $$("[data-q]", root).forEach((b) => b.addEventListener("click", () => {
      user();
      root.dataset.q = b.dataset.q;
      $$(".ask button", root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      start(1);
    }));
    $$(".quiz .opts button", root).forEach((b) => b.addEventListener("click", () => {
      user(); show(4); stop();
      const right = "right" in b.dataset;
      $$(".quiz .opts button", root).forEach((x) => x.classList.remove("ok", "no"));
      b.classList.add(right ? "ok" : "no");
      $(".res", root).textContent = right ? "Correct. Score: 1 out of 1." : "Not quite. It searches the documents first.";
    }));
    $$("[data-lunch]", root).forEach((b) => b.addEventListener("click", () => {
      user();
      $$(".pick", root).forEach((x) => { x.textContent = b.dataset.lunch; });
      show(2); running = true; play.textContent = "Pause"; run();
    }));
    show(calm ? btns.length : 1);
    play.textContent = calm ? "Replay" : "Play";
    players.set(root, { start: () => { if (!touched && !calm) start(1); }, stop: () => { if (running) stop(); } });
  });
  const seen = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const p = players.get(e.target);
    if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); p.start(); }
    if (!e.isIntersecting) p.stop();
  }), { threshold: 0.45 });
  players.forEach((_, el) => io.observe(el));

  /* ---------- Tabs ---------- */
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const pick = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute("aria-selected", String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute("aria-controls")).toggleAttribute("data-later", !on);
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => pick(t));
      t.addEventListener("keydown", (e) => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        const n = tabs[(i + d + tabs.length) % tabs.length];
        pick(n); n.focus();
      });
    });
  });

  /* ---------- Own projects ---------- */

  /* ---------- What I do: 9 steps, idea to live product ---------- */
  {
    const box = $("[data-loop]"), nodes = $$(".zlp-node", box), caps = $$(".zlp-cap", box), scenes = $$(".zscene", box);
    const rail = $(".zlp-rail", box), bar = $(".zlp-timer", box), num = $("[data-lp-n]", box), stream = $("[data-lp-stream]", box), btn = $(".zlp-play", box);
    const words = stream.textContent.split(" "), AI = scenes.findIndex((s) => s.classList.contains("zsc-ai"));
    const len = (i) => (i === AI ? 9000 : 5000);
    let now = 0, timer = 0, typing = 0, seenIt = false, paused = calm;
    const show = (i) => {
      now = i;
      box.style.setProperty("--dur", `${len(i)}ms`);
      nodes.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("done", k < i); if (k === i) s.setAttribute("aria-current", "step"); else s.removeAttribute("aria-current"); });
      [caps, scenes].forEach((l) => l.forEach((s, k) => s.classList.toggle("on", k === i)));
      num.textContent = i + 1;
      const n = nodes[i];
      rail.scrollTo({ left: n.offsetLeft - rail.clientWidth / 2 + n.offsetWidth / 2, behavior: calm ? "auto" : "smooth" });
      bar.classList.remove("run"); void bar.offsetWidth; if (!paused) bar.classList.add("run");
      clearTimeout(typing); clearInterval(typing); stream.textContent = words.join(" ");
      if (i === AI && !calm) { let w = 0; stream.textContent = ""; typing = setTimeout(() => { typing = setInterval(() => { w += 1; stream.textContent = words.slice(0, w).join(" "); if (w >= words.length) clearInterval(typing); }, 110); }, 2400); }
    };
    const run = () => {
      clearTimeout(timer);
      if (paused || !seenIt || document.hidden) return;
      timer = setTimeout(() => { show((now + 1) % scenes.length); run(); }, len(now));
    };
    const label = () => { btn.textContent = paused ? "Play" : "Pause"; btn.setAttribute("aria-label", paused ? "Play the steps" : "Pause the steps"); };
    nodes.forEach((n, i) => n.addEventListener("click", () => { paused = true; label(); show(i); run(); }));
    btn.addEventListener("click", () => { paused = !paused; label(); box.classList.toggle("still", paused); show(paused ? now : (now + 1) % scenes.length); run(); });
    nodes.forEach((n) => n.addEventListener("click", () => box.classList.remove("still")));
    new IntersectionObserver(([e]) => { const was = seenIt; seenIt = e.isIntersecting; if (seenIt && !was) show(now); run(); }, { threshold: 0.25 }).observe(box);
    document.addEventListener("visibilitychange", run);
    label();
  }

  /* ---------- Skills: keep the side wire level with the backend, rest when out of view ---------- */
  {
    const side = $(".st-int"), be = $(".st-be"), map = $(".smap");
    const place = () => side.style.setProperty("--wy", `${Math.round(be.offsetTop + be.offsetHeight / 2 - side.offsetTop)}px`);
    place(); new ResizeObserver(place).observe(be);
    new IntersectionObserver(([e]) => map.classList.toggle("still", !e.isIntersecting)).observe(map);
    const lit = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("lit", e.isIntersecting)), { rootMargin: "-38% 0px -38% 0px" });
    $$(".st-layer").forEach((l) => lit.observe(l));
  }

  /* ---------- Quick view and copy ---------- */
  $$("[data-dlg]").forEach((b) => b.addEventListener("click", () => document.getElementById(b.dataset.dlg).showModal()));
  $$("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    $("[data-close]", d).addEventListener("click", () => d.close());
  });

  /* ---------- My journey: a story in 7 chapters, the bar on top fills and turns the page ---------- */
  {
    const box = $("#qv"), stops = $$(".jn", box), says = $$(".jy-s", box), stage = $(".jy-st", box), btn = $("#j-play"), back = $("#j-back"), next = $("#j-next"), last = stops.length - 1;
    let now = 0, play = false;
    const label = () => { btn.textContent = play ? "Pause" : now === last ? "Replay" : "Play"; box.classList.toggle("held", !play); back.disabled = now === 0; next.disabled = now === last; };
    const show = (n) => {
      now = n;
      stops.forEach((b, i) => { b.classList.remove("cur"); b.classList.toggle("past", i < n); if (i === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      says.forEach((s, i) => s.classList.toggle("on", i === n));
      void box.offsetWidth; stops[n].classList.add("cur");
      if (n === last) play = false;
      label();
    };
    /* Next, Back, a tab, a key or a swipe: go there and keep playing */
    const go = (n) => { play = !calm; stage.setAttribute("aria-live", "polite"); show(Math.max(0, Math.min(last, n))); };
    const begin = () => { play = !calm; stage.removeAttribute("aria-live"); show(0); };
    stops.forEach((b, i) => { b.addEventListener("click", () => go(i)); $("u i", b).addEventListener("animationend", () => { if (play && i === now) { stage.removeAttribute("aria-live"); show(now + 1); } }); });
    btn.hidden = calm;
    $("#qv-open").addEventListener("click", begin);
    btn.addEventListener("click", () => { if (!play && now === last) { begin(); return; } play = !play; label(); });
    back.addEventListener("click", () => go(now - 1));
    next.addEventListener("click", () => go(now + 1));
    box.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) go(now + d); });
    /* phones: swipe left or right */
    let x0 = 0, y0 = 0;
    stage.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", (e) => { const t = e.changedTouches[0], x = t.clientX - x0; if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(t.clientY - y0)) go(now + (x < 0 ? 1 : -1)); });
    box.addEventListener("close", () => { play = false; box.classList.add("held"); });
    $("[data-go]", box).addEventListener("click", () => box.close());
  }

  /* ---------- First page: one tap loads the same sample data on web and mobile, layer by layer ---------- */
  {
    const home = $(".hero"), box = $(".sg"), apps = $$(".sg-apps button", box), steps = $$(".sg-flow button", box), btn = $(".sg-play", box), say = $(".sg-say span", box);
    /* features from the real projects, shown with sample data */
    const DATA = [
      { url: "recruiting.example.com", toast: "Meet link created", tsub: "Calendar and email updated", ticon: "video",
        say: ["A recruiter schedules an interview.", "FastAPI takes the request.", "PostgreSQL saves the interview.", "AI scores each resume against the job.", "Calendar, Meet, email and Slack join in.", "Candidate documents stay encrypted.", "Interview booked, and everyone is told."] },
      { url: "charging.example.com", toast: "Slot booked", tsub: "Owner’s dashboard updated", ticon: "bolt",
        say: ["A driver needs to charge.", "The Go API takes the request.", "PostgreSQL sends stations and bookings.", "AI suggests the best station.", "App and dashboard update together.", "Each role sees only its own screens.", "Slot booked, on mobile and web."] },
      { url: "learning.example.com", toast: "Plan approved", tsub: "The learner is told", ticon: "check",
        say: ["A learner opens their plan.", "FastAPI asks for the plan.", "PostgreSQL sends skills and courses.", "Four AI agents build the plan.", "The manager’s approval is saved.", "Guardrails check the agents’ answers.", "The approved plan is ready."] },
    ];
    const TIME = [1500, 1300, 1700, 1700, 1900, 1500, 3000], last = 6;
    const icon = (el, id) => $("use", el).setAttribute("href", `#${id}`);
    let app = 0, now = last, timer = 0, playing = !calm, seen = false;
    const fill = (n) => {
      app = n; const d = DATA[n];
      box.dataset.app = n; home.dataset.app = n;
      $$("[data-s]", box).forEach((e) => { e.textContent = d[e.dataset.s]; });
      icon($(".sg-toast i", box), d.ticon);
      apps.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    };
    const show = (n) => {
      now = n;
      for (let k = 1; k <= last; k += 1) box.classList.toggle(`g${k}`, n >= k);
      steps.forEach((b, i) => { b.classList.toggle("now", i + 1 === n); b.classList.toggle("got", i + 1 <= n); if (i + 1 === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      say.textContent = DATA[app].say[n];
      home.dataset.layer = n;
    };
    const label = () => { btn.classList.toggle("off", !playing); btn.setAttribute("aria-label", playing ? "Pause" : "Play"); };
    const next = () => { if (now === last) { fill((app + 1) % DATA.length); show(0); } else show(now + 1); };
    const wait = () => { clearTimeout(timer); if (playing && seen) timer = setTimeout(() => { next(); wait(); }, TIME[now]); };
    fill(0); show(calm ? last : 0);
    if (!calm) {
      btn.hidden = false; label();
      btn.addEventListener("click", () => { playing = !playing; label(); if (playing) next(); wait(); });
      new IntersectionObserver(([e]) => { seen = e.isIntersecting; box.classList.toggle("still", !seen); home.classList.toggle("still", !seen); wait(); }, { threshold: 0.15 }).observe(box);
    }
    /* an app starts from the tap, a layer stops there */
    apps.forEach((b, i) => b.addEventListener("click", () => { fill(i); if (calm) return; playing = true; label(); show(0); wait(); }));
    steps.forEach((b, i) => b.addEventListener("click", () => { playing = false; label(); show(i + 1); wait(); }));
  }

  /* the 7 project icons say their name */
  {
    const note = $(".h-pr p span"), first = note.textContent;
    $$(".h-pr a").forEach((a) => { const on = () => { note.textContent = a.title; }, off = () => { note.textContent = first; }; a.addEventListener("pointerenter", on); a.addEventListener("focus", on); a.addEventListener("pointerleave", off); a.addEventListener("blur", off); });
  }

  const road = $(".road2");
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => road.classList.toggle("still", !e.isIntersecting)).observe(road);

  const copy = $("#copy");
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(copy.dataset.mail); copy.textContent = "Email copied"; }
    catch { copy.textContent = "Press and hold the address"; }
    setTimeout(() => { copy.textContent = "Copy email"; }, 2200);
  });

  /* ---------- Dock: mark the current section ---------- */
  const docks = $$(".dock a");
  const spots = docks.map((a) => $(a.getAttribute("href")));
  const dock = $(".dock"), pill = $(".dk");
  let cur = -1;
  const slide = () => { const a = docks[cur]; pill.style.translate = `${a.offsetLeft}px 0`; pill.style.width = `${a.offsetWidth}px`; dock.classList.add("has"); };
  const mark = () => {
    let n = 0;
    spots.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.45) n = i; });
    if (n === cur) return;
    cur = n;
    docks.forEach((a, i) => (i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    slide();
  };
  let queued = false;
  /* phones: the menu steps aside while reading down, and comes back when scrolling up */
  const phone = matchMedia("(max-width: 640px), (max-height: 500px)");
  let lastY = scrollY;
  const tuck = () => {
    const y = scrollY, d = y - lastY;
    if (Math.abs(d) < 8) return;
    lastY = y;
    dock.classList.toggle("away", phone.matches && d > 0 && y > 160 && y + innerHeight < document.documentElement.scrollHeight - 60);
  };
  addEventListener("scroll", () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; mark(); tuck(); }); }, { passive: true });
  addEventListener("resize", slide);
  mark();
  if (document.fonts) document.fonts.ready.then(slide);

  /* ---------- Work: which project is on screen ---------- */
  const worlds = $$(".world"), wl = $$(".w-nav a"), row = $(".w-nav ul");
  const spot = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const n = worlds.indexOf(e.target);
    wl.forEach((a, i) => (i === n ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    row.scrollTo({ left: wl[n].offsetLeft - row.clientWidth / 2 + wl[n].offsetWidth / 2, behavior: calm ? "auto" : "smooth" });
  }), { rootMargin: "-45% 0px -54% 0px" });
  worlds.forEach((w) => spot.observe(w));

  if (!move) return;

  /* ---------- Big moments ---------- */
  gsap.registerPlugin(ScrollTrigger);
  gsap.timeline({ defaults: { ease: "power3.out", duration: 0.7, clearProps: "transform" } })
    .from(".hero-copy > *", { y: 16, stagger: 0.05 }, 0)
    .from(".sg-top, .sg-win, .sg-ph, .sg-flow, .sg-say", { y: 30, stagger: 0.07 }, 0.05);

  /* one calm entrance per block, always the same */
  const rise = (sel, y = 56) => $$(sel).forEach((el) => gsap.from(el, { y, opacity: 0, duration: 1.1, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: el, start: "top 92%", once: true } }));
  rise(".do h2, .work-h h2, .own h2, .skills h2, .trip h2, .contact h2, .zlp, .world, .op", 56);
  /* the line and its stops arrive together: each stop shows when the line reaches it */
  {
    const li = $$("li", road), t = gsap.timeline({ scrollTrigger: { trigger: road, start: "top 85%", once: true } });
    t.fromTo(road, { "--r": 0 }, { "--r": 1, duration: 0.9, ease: "none" }, 0);
    li.forEach((el, i) => t.from(el, { opacity: 0, y: 16, duration: 0.35, ease: "power3.out", clearProps: "transform,opacity" }, i ? (0.9 * i) / (li.length - 1) - 0.08 : 0));
  }
  $$(".st-layer").forEach((el) => {
    gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity" }, scrollTrigger: { trigger: el, start: "top 90%", once: true } })
      .from(el, { y: 44, opacity: 0, duration: 0.9 })
      .from($$(".tk", el), { y: 14, opacity: 0, duration: 0.55, stagger: 0.03 }, 0.2)
      .from($$(".lvl i", el), { scaleY: 0, transformOrigin: "bottom", duration: 0.45, stagger: 0.006 }, 0.4);
  });
  addEventListener("load", () => ScrollTrigger.refresh());
})();
