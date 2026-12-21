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

  const nav = $("#nav");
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

  $$("[data-open-ai]").forEach((b) =>
    b.addEventListener("click", () => {
      const launcher = document.getElementById("pavanAiLauncher");
      if (launcher) launcher.click();
      else location.href = "#contact";
    })
  );

  /* ---------- Smooth scroll (Lenis) ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: (node) => !!(node.closest && node.closest(".pavan-ai-window, .menu")),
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
    if (lenis) lenis.scrollTo(target, { offset: target.id === "home" ? 0 : -10, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  /* ---------- Mobile menu ---------- */
  const burger = $("#burger");
  const menu = $("#menu");
  let menuOpen = false;
  const setMenu = (open) => {
    menuOpen = open;
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    if (open) nav.classList.remove("hide");
    if (lenis) open ? lenis.stop() : lenis.start();
    else body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!menuOpen));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) { setMenu(false); burger.focus(); } });
  matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches && menuOpen) setMenu(false); });

  /* ---------- Anchor links ---------- */
  $$('a[href^="#"]:not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menuOpen) setMenu(false);
      scrollToEl(target);
      history.replaceState(null, "", id === "#home" ? location.pathname : id);
    });
  });

  /* ---------- Header state + progress ---------- */
  const bar = $("#progress");
  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle("scrolled", y > 24);
    if (!menuOpen) nav.classList.toggle("hide", y > lastY + 2 && y > 500);
    if (y < lastY - 2) nav.classList.remove("hide");
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
  };
  if (lenis) lenis.on("scroll", (l) => onScroll(l.scroll));
  else addEventListener("scroll", () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);

  /* ---------- Nav indicator + active section ---------- */
  const pill = $(".nav-pill");
  const indicator = $("#nav-indicator");
  const navLinks = $$("[data-nav]");
  let activeLink = null;
  const moveIndicator = (link) => {
    if (!indicator) return;
    if (!link) { indicator.style.opacity = "0"; return; }
    indicator.style.opacity = "1";
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };
  const sectionToLink = { about: "#about", experience: "#experience", projects: "#projects", skills: "#skills", education: "#skills", contact: "#contact" };
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const href = sectionToLink[en.target.id];
        activeLink = navLinks.find((l) => l.getAttribute("href") === href) || null;
        navLinks.forEach((l) => l.classList.toggle("active", l === activeLink));
        moveIndicator(activeLink);
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ["home", ...Object.keys(sectionToLink)].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  if (pill) {
    navLinks.forEach((l) => l.addEventListener("mouseenter", () => moveIndicator(l)));
    pill.addEventListener("mouseleave", () => moveIndicator(activeLink));
  }
  addEventListener("resize", () => moveIndicator(activeLink));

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

  /* ---------- In-view triggers for CSS demos ---------- */
  const viewIO = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in-view"); viewIO.unobserve(en.target); } }),
    { threshold: 0.35 }
  );
  $$(".b-evals, .b-rag").forEach((el) => viewIO.observe(el));

  /* ---------- Streaming chat demo ---------- */
  const typeEl = $("#chat-type");
  const reply =
    "Three things: set up your accounts, read the two core policies, and book a call with your onboarding buddy. Source: onboarding guide.";
  if (typeEl) {
    if (reduce) typeEl.textContent = reply;
    else {
      let gen = 0; // each run gets its own token; a newer run or leaving view stops older ones
      const words = reply.split(" ");
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const run = async (my) => {
        while (my === gen) {
          typeEl.textContent = "";
          await sleep(700);
          for (let i = 0; i < words.length; i++) {
            if (my !== gen) return;
            typeEl.textContent += (i ? " " : "") + words[i];
            await sleep(70 + Math.random() * 90);
          }
          await sleep(3200);
        }
      };
      let visible = false;
      const chatIO = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting && !visible) { visible = true; run(++gen); }
          else if (!en.isIntersecting && visible) { visible = false; gen++; }
        });
      }, { threshold: 0.3 });
      chatIO.observe($(".b-chat"));
    }
  }

  /* ---------- Skill tabs + radar highlight ---------- */
  const tabsEl = $$(".sk-tab");
  const selectCat = (cat, focus) => {
    tabsEl.forEach((t) => {
      const on = t.dataset.cat === cat;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$(".sk-panel").forEach((p) => p.classList.toggle("on", p.id === "panel-" + cat));
    $$(".r-dot, .r-label").forEach((n) => n.classList.toggle("on", n.dataset.cat === cat));
    const panel = document.getElementById("panel-" + cat);
    if (panel && window.gsap && !reduce) {
      gsap.from(panel.querySelectorAll(".sk-list li"), { y: 10, autoAlpha: 0, stagger: 0.035, duration: 0.45, ease: "power2.out", overwrite: true });
      gsap.from(panel.querySelectorAll(".sk-meter i.on"), { scaleX: 0, stagger: 0.012, duration: 0.5, ease: "power3.out", delay: 0.1 });
    }
  };
  tabsEl.forEach((t, i) => {
    t.addEventListener("click", () => selectCat(t.dataset.cat));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const next = tabsEl[(i + (e.key === "ArrowRight" ? 1 : -1) + tabsEl.length) % tabsEl.length];
      selectCat(next.dataset.cat, true);
    });
  });
  $$(".r-dot, .r-label").forEach((n) => n.addEventListener("click", () => selectCat(n.dataset.cat)));
  if (tabsEl.length) $$(".r-dot, .r-label").forEach((n) => n.classList.toggle("on", n.dataset.cat === tabsEl[0].dataset.cat));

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
    .from(".nav-in", { y: -30, autoAlpha: 0, duration: 1 }, 0)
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

  /* ---------- Skills radar ---------- */
  const area = $(".r-area");
  if (area) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".radar", start: "top 85%", once: true } });
    tl.from(".r-grid", { scale: 0, transformOrigin: "170px 160px", stagger: 0.06, duration: 0.8, ease })
      .from(area, { scale: 0, duration: 1.2, ease: "elastic.out(1, 0.7)" }, 0.3)
      .from(".r-dot", { scale: 0, transformOrigin: "center", stagger: 0.06, duration: 0.5, ease: "back.out(2)" }, 0.8)
      .from(".r-label", { autoAlpha: 0, stagger: 0.05, duration: 0.5 }, 0.6);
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
