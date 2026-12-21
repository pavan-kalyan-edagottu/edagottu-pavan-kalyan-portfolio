/* Pavan Kalyan Edagottu — portfolio interactions
   Lenis smooth scroll + GSAP (ScrollTrigger, SplitText).
   Everything degrades gracefully: without JS, without the CDN, or with reduced motion,
   all content stays visible and usable. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const animate = hasGsap && !reduce;

  const loader = $("#loader");
  const body = document.body;

  /* ---------- Small utilities ---------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const clock = $("#clock");
  const tick = () => {
    if (!clock) return;
    clock.textContent = new Intl.DateTimeFormat("en-IN", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata",
    }).format(new Date());
  };
  tick();
  setInterval(tick, 30000);

  const copyBtn = $("#copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const label = copyBtn.querySelector("span");
      try {
        await navigator.clipboard.writeText(copyBtn.dataset.email);
        copyBtn.classList.add("copied");
        label.textContent = "Copied";
      } catch {
        label.textContent = copyBtn.dataset.email;
      }
      setTimeout(() => { copyBtn.classList.remove("copied"); label.textContent = "Copy email"; }, 2200);
    });
  }

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  const scrollToEl = (target) => {
    const centre = target.hasAttribute("data-loop");
    const gap = centre ? Math.max(10, (innerHeight - target.offsetHeight) / 2) : 10;
    if (lenis) lenis.scrollTo(target, { offset: target.id === "home" ? 0 : -gap, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: centre ? "center" : "start" });
  };

  /* ---------- Anchor links ---------- */
  $$('a[href^="#"]:not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      scrollToEl(target);
      history.replaceState(null, "", id === "#home" ? location.pathname : id);
    });
  });

  /* ---------- Scroll progress ---------- */
  const bar = $("#progress");
  const onScroll = (y) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  };
  if (lenis) lenis.on("scroll", (l) => onScroll(l.scroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);

  /* ---------- Pointer effects ---------- */
  if (fine) {
    $$(".spot").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--x", `${e.clientX - r.left}px`);
        el.style.setProperty("--y", `${e.clientY - r.top}px`);
      });
    });
    const hero = $("#home");
    const lit = $("#dots-lit");
    if (hero && lit) {
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        lit.style.setProperty("--mx", `${e.clientX - r.left}px`);
        lit.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    }
  }

  /* ---------- What I do: one window that keeps playing idea → production ---------- */
  const loop = $("[data-loop]");
  if (loop) {
    const nodes = $$(".lp-node", loop);
    const caps = $$(".lp-cap", loop);
    const scenes = $$(".scene", loop);
    const rail = $(".lp-rail", loop);
    const timerEl = $(".lp-timer", loop);
    const nEl = $("[data-lp-n]", loop);
    const stream = $("[data-lp-stream]", loop);
    const fullText = stream ? stream.textContent : "";
    const AI = scenes.findIndex((s) => s.classList.contains("sc-ai"));
    const timeFor = (i) => (i === AI ? 6000 : 4500);
    let idx = 0, timer = 0, gen = 0, visible = false;

    const typeOut = () => {
      if (!stream) return;
      const my = ++gen;
      const words = fullText.split(" ");
      let w = 0;
      stream.textContent = "";
      const tick = () => {
        if (my !== gen) return;
        w += 1;
        stream.textContent = words.slice(0, w).join(" ");
        if (w < words.length) setTimeout(tick, 60);
      };
      setTimeout(tick, 1200);
    };

    const show = (i) => {
      idx = i;
      loop.style.setProperty("--dur", timeFor(i) + "ms");
      nodes.forEach((s, k) => { s.classList.toggle("on", k === i); s.classList.toggle("done", k < i); });
      caps.forEach((s, k) => s.classList.toggle("on", k === i));
      scenes.forEach((s, k) => s.classList.toggle("on", k === i));
      if (rail) rail.style.setProperty("--p", (i / (nodes.length - 1)).toFixed(3));
      if (nEl) nEl.textContent = String(i + 1).padStart(2, "0");
      if (timerEl) { timerEl.classList.remove("run"); void timerEl.offsetWidth; timerEl.classList.add("run"); }
      if (i === AI) typeOut(); else gen++;
    };

    const run = () => {
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = setTimeout(() => { show((idx + 1) % scenes.length); run(); }, timeFor(idx));
    };

    if (reduce) {
      show(0);
    } else {
      new IntersectionObserver(([e]) => {
        const was = visible;
        visible = e.isIntersecting;
        if (visible && !was) { show(idx); run(); }
        if (!visible) clearTimeout(timer);
      }, { threshold: 0.25 }).observe(loop);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) { show(idx); run(); } else clearTimeout(timer); });
    }
  }

  /* ---------- Skills: anchor the integrations wire to the backend layer ---------- */
  const stInt = $(".st-int"), stBe = $(".st-be");
  const placeWire = () => {
    if (!stInt || !stBe) return;
    // offsetTop ignores the reveal transforms, so the wire lines up after animations finish
    stInt.style.setProperty("--wy", `${Math.round(stBe.offsetTop + stBe.offsetHeight / 2 - stInt.offsetTop)}px`);
  };
  placeWire();
  addEventListener("resize", placeWire);
  addEventListener("load", placeWire);
  if (window.ResizeObserver && stBe) new ResizeObserver(placeWire).observe(stBe);

  /* ---------- Without GSAP: finish here ---------- */
  const endLoader = () => loader && loader.classList.add("done");
  if (!animate) {
    endLoader();
    return;
  }

  /* =========================================================
     GSAP animations
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  const ease = "expo.out";

  /* ---------- Hero intro (built paused, so initial states apply under the loader) ---------- */
  const intro = gsap.timeline({ paused: true, defaults: { ease, duration: 1.3 } });
  intro
    .from(".hero-title .line > span", { yPercent: 115, stagger: 0.09 }, 0.05)
    .from(".hero-in", { y: 26, autoAlpha: 0, stagger: 0.08, duration: 1.1 }, 0.3)
    .fromTo("#portrait", { clipPath: "inset(100% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.4, ease: "expo.inOut" }, 0.1)
    .from("#portrait img", { scale: 1.35, duration: 1.8 }, 0.1)
    .from(".badge", { scale: 0, rotation: -120, duration: 1.2, ease: "back.out(1.6)" }, 0.9)
    .from(".id-card", { y: 20, autoAlpha: 0, duration: 1 }, 0.8)
    .from(".stat", { y: 24, autoAlpha: 0, stagger: 0.07, duration: 1 }, 0.6)
    .from(".hero-bg", { autoAlpha: 0, duration: 1.6, ease: "power2.out" }, 0);

  if (lenis) lenis.stop();
  const startSite = () => {
    endLoader();
    if (lenis) lenis.start();
    ScrollTrigger.refresh();
  };

  const seen = sessionStorage.getItem("pk-intro");
  if (seen || !loader) {
    startSite();
    intro.play();
  } else {
    sessionStorage.setItem("pk-intro", "1");
    const num = $("#loader-num");
    const lbar = $("#loader-bar");
    const counter = { v: 0 };
    const lt = gsap.timeline();
    lt.to(counter, {
      v: 100, duration: 1.5, ease: "power2.inOut",
      onUpdate: () => { num.textContent = Math.round(counter.v); lbar.style.transform = `scaleX(${counter.v / 100})`; },
    })
      .to(".loader-row, .loader-bar", { y: -30, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, "+=0.1")
      .to(loader, { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=0.15")
      .add(() => intro.play(), "-=0.55")
      .add(startSite);
    // Safety net: never trap the visitor behind the loader.
    setTimeout(() => { if (!loader.classList.contains("done")) { lt.progress(1); } }, 5000);
  }

  /* ---------- Hero parallax ---------- */
  gsap.to(".hero-visual", {
    yPercent: 12, ease: "none",
    scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to(".hero-glow", {
    yPercent: 40, ease: "none",
    scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true },
  });

  /* ---------- Portrait tilt + magnetic buttons ---------- */
  if (fine) {
    const visual = $(".hero-visual");
    const portrait = $("#portrait-wrap");
    if (visual && portrait) {
      gsap.set(portrait, { transformPerspective: 900 });
      const rx = gsap.quickTo(portrait, "rotationX", { duration: 0.8, ease: "power3.out" });
      const ry = gsap.quickTo(portrait, "rotationY", { duration: 0.8, ease: "power3.out" });
      visual.addEventListener("pointermove", (e) => {
        const r = visual.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 10); rx(-py * 10);
      });
      visual.addEventListener("pointerleave", () => { rx(0); ry(0); });
    }

    $$(".magnetic").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener("pointerleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ---------- Section titles: line-by-line mask reveal ---------- */
  $$("[data-split]").forEach((el) => {
    if (window.SplitText) {
      SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110, duration: 1.2, ease, stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 86%", once: true },
          }),
      });
    } else {
      gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.1, ease, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    }
  });

  /* ---------- Generic reveals ---------- */
  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 28, autoAlpha: 0, duration: 0.9, ease,
      scrollTrigger: { trigger: el, start: "top 96%", once: true },
    });
  });

  $$("[data-reveal-group]").forEach((group) => {
    const items = Array.from(group.children);
    gsap.set(items, { y: 32, autoAlpha: 0 });
    ScrollTrigger.batch(items, {
      start: "top 97%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.85, ease, stagger: 0.07, overwrite: true }),
    });
  });

  /* ---------- Marquee: react to scroll speed ---------- */
  const track = $(".marquee-track");
  if (track) {
    ScrollTrigger.create({
      trigger: ".marquee",
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 1200, 3);
        gsap.to(track, { skewX: self.direction * -v * 2, duration: 0.4, overwrite: "auto" });
      },
      onLeave: () => gsap.to(track, { skewX: 0, duration: 0.4 }),
      onLeaveBack: () => gsap.to(track, { skewX: 0, duration: 0.4 }),
    });
  }

  /* ---------- Counters (hero stats: run as part of the intro) ---------- */
  const runCounters = () => {
    $$("[data-count]").forEach((el, i) => {
      const end = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      const obj = { v: 0 };
      gsap.to(obj, {
        v: end, duration: 1.8, ease: "power3.out", delay: i * 0.08,
        onUpdate: () => { el.textContent = obj.v.toFixed(dec); },
        onComplete: () => { el.textContent = end.toFixed(dec); },
      });
    });
  };
  $$("[data-count]").forEach((el) => { el.textContent = (0).toFixed(parseInt(el.dataset.decimals || "0", 10)); });
  intro.add(runCounters, 0.7);

  /* ---------- Experience timeline ---------- */
  gsap.to("#tl-fill", {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: ".timeline", start: "top 65%", end: "bottom 65%", scrub: 0.6 },
  });
  $$(".job").forEach((job) => {
    ScrollTrigger.create({
      trigger: job,
      start: "top 65%",
      onEnter: () => job.classList.add("active"),
      onLeaveBack: () => job.classList.remove("active"),
    });
  });

  /* ---------- Projects: simple fade-up, nothing stays hidden ---------- */
  $$(".pcard").forEach((card) => {
    gsap.from(card, {
      y: 36, autoAlpha: 0, duration: 0.9, ease,
      scrollTrigger: { trigger: card, start: "top 96%", once: true },
    });
  });

  /* ---------- Skills: layered architecture ---------- */
  const stack = $("[data-stack]");
  if (stack) {
    const layers = $$(".st-layer", stack);
    layers.forEach((layer) => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: layer, start: "top 92%", once: true } });
      tl.from(layer, { y: 44, autoAlpha: 0, scale: 0.97, duration: 0.9, ease })
        .from($(".st-ico", layer), { scale: 0.4, rotate: -30, autoAlpha: 0, duration: 0.7, ease: "back.out(2)" }, 0.15)
        .from($$(".tk", layer), { y: 12, autoAlpha: 0, duration: 0.5, ease: "power2.out", stagger: 0.035 }, 0.25)
        .from($$(".tk .lvl i", layer), { scaleY: 0, transformOrigin: "bottom", duration: 0.4, ease: "power2.out", stagger: 0.006 }, 0.45);
      // light up the layer the visitor is reading
      ScrollTrigger.create({ trigger: layer, start: "top 62%", end: "bottom 38%", toggleClass: "lit" });
    });
    $$(".st-wire", stack).forEach((wire) => {
      gsap.from(wire, { scaleY: 0, duration: 0.9, ease, scrollTrigger: { trigger: wire, start: "top 90%", once: true } });
    });
    $$(".st-proto", stack).forEach((label) => {
      gsap.from(label, { x: -10, autoAlpha: 0, duration: 0.7, ease, scrollTrigger: { trigger: label, start: "top 90%", once: true } });
    });
  }

  /* ---------- Education: score rings + journey ---------- */
  $$(".ring-fg").forEach((c) => {
    gsap.from(c, {
      strokeDashoffset: parseFloat(c.dataset.c), duration: 1.8, ease: "power3.out",
      scrollTrigger: { trigger: c, start: "top 92%", once: true },
    });
  });
  gsap.from(".journey li", {
    y: 20, autoAlpha: 0, stagger: 0.1, duration: 0.8, ease,
    scrollTrigger: { trigger: ".journey", start: "top 92%", once: true },
  });

  /* ---------- Eyebrow labels: text scramble on reveal ---------- */
  const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+<>";
  const scramble = (str) => str.split("").map((ch) => (ch === " " ? " " : glyphs[Math.floor(Math.random() * glyphs.length)])).join("");
  $$(".eyebrow").forEach((el) => {
    const final = el.textContent.trim();
    ScrollTrigger.create({
      trigger: el, start: "top 90%", once: true,
      onEnter: () => {
        const prog = { t: 0 };
        gsap.to(prog, {
          t: 1, duration: 0.9, ease: "power2.out",
          onUpdate: () => {
            const n = Math.floor(prog.t * final.length);
            el.textContent = final.slice(0, n) + scramble(final.slice(n));
          },
          onComplete: () => { el.textContent = final; },
        });
      },
    });
  });

  /* ---------- Contact glow drift ---------- */
  gsap.fromTo(".contact-glow", { yPercent: 30, scale: 0.8 }, {
    yPercent: 0, scale: 1, ease: "none",
    scrollTrigger: { trigger: ".contact", start: "top bottom", end: "bottom bottom", scrub: true },
  });

  /* ---------- Keep measurements right once fonts arrive ---------- */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
})();
