/* ============================================================
   Siddhesh Portfolio — SIGNATURE animation layer (2026-12-24)
   Unique to this portfolio; do NOT overwrite with the shared
   gsap-rollout layer. Daily builds replace only index.html, so
   this file + style.css signature block persist across builds.
   Safe by design:
   - prefers-reduced-motion -> does nothing at all.
   - GSAP CDN fail -> vanilla effects (particles/cursor/tilt)
     still run; no content is ever hidden waiting for GSAP.
   - Never hides content via CSS; GSAP sets initial states only,
     with a 4s force-show safety net.
   - Transform/opacity only. No scroll-jacking, no pinning.
   - Mobile: fewer particles, no cursor/tilt/magnetic.
   - Idempotent.
   ============================================================ */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__sigPortfolioDone) return;
  window.__sigPortfolioDone = true;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  var small = Math.min(window.innerWidth, window.innerHeight) < 640;
  var gsap = window.gsap || null;
  var hasST = !!(gsap && window.ScrollTrigger);
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  ready(function () {
    /* ---------- 1. Brief preloader (once per session, JS-only) ---------- */
    try {
      if (!window.sessionStorage.getItem("sigPreloaded")) {
        window.sessionStorage.setItem("sigPreloaded", "1");
        var pre = document.createElement("div");
        pre.className = "sig-preloader";
        pre.setAttribute("aria-hidden", "true");
        pre.innerHTML = '<div><div class="sig-logo">S</div><div class="sig-bar"><i></i></div></div>';
        document.body.appendChild(pre);
        setTimeout(function () {
          pre.classList.add("done");
          setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 550);
        }, 750);
      }
    } catch (e) { /* storage blocked: skip preloader */ }

    /* ---------- 2. Aurora particle canvas in .bg-art ---------- */
    (function particles() {
      var host = document.querySelector(".bg-art");
      if (!host || !window.requestAnimationFrame) return;
      var canvas = document.createElement("canvas");
      canvas.id = "sigParticles";
      canvas.setAttribute("aria-hidden", "true");
      host.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      if (!ctx) return;
      var W = 0, H = 0, pts = [], raf = null, last = 0;
      var COUNT = small ? 26 : 58;
      var mouse = { x: -9999, y: -9999 };
      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        W = window.innerWidth; H = window.innerHeight;
        canvas.width = Math.floor(W * dpr);
        canvas.height = Math.floor(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function seed() {
        pts = [];
        for (var i = 0; i < COUNT; i++) {
          pts.push({
            x: Math.random() * W, y: Math.random() * H,
            r: 0.8 + Math.random() * 2.1,
            vx: (Math.random() - 0.5) * 0.22, vy: -0.08 - Math.random() * 0.26,
            hue: Math.random() < 0.22 ? "240,171,252" : "192,132,252",
            tw: Math.random() * Math.PI * 2
          });
        }
      }
      function frame(t) {
        raf = window.requestAnimationFrame(frame);
        if (t - last < (small ? 33 : 16)) return; /* ~30fps mobile */
        last = t;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          p.x += p.vx; p.y += p.vy; p.tw += 0.03;
          if (fine) {
            var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
            if (d2 < 13000 && d2 > 1) { var f = 26 / d2; p.x += dx * f; p.y += dy * f; }
          }
          if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
          if (p.x < -6) p.x = W + 6; else if (p.x > W + 6) p.x = -6;
          var a = 0.32 + 0.3 * (0.5 + 0.5 * Math.sin(p.tw));
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(" + p.hue + "," + a.toFixed(3) + ")";
          ctx.fill();
        }
        if (!small) { /* constellation lines, desktop only */
          ctx.lineWidth = 1;
          for (var a2 = 0; a2 < pts.length; a2++) {
            for (var b = a2 + 1; b < pts.length; b++) {
              var ddx = pts[a2].x - pts[b].x, ddy = pts[a2].y - pts[b].y;
              var dd = ddx * ddx + ddy * ddy;
              if (dd < 11000) {
                ctx.strokeStyle = "rgba(168,85,247," + (0.13 * (1 - dd / 11000)).toFixed(3) + ")";
                ctx.beginPath();
                ctx.moveTo(pts[a2].x, pts[a2].y);
                ctx.lineTo(pts[b].x, pts[b].y);
                ctx.stroke();
              }
            }
          }
        }
      }
      function start() { if (!raf && !document.hidden) raf = window.requestAnimationFrame(frame); }
      function stop() { if (raf) { window.cancelAnimationFrame(raf); raf = null; } }
      resize(); seed(); start();
      var rT = null;
      window.addEventListener("resize", function () {
        clearTimeout(rT);
        rT = setTimeout(function () { resize(); seed(); }, 180);
      }, { passive: true });
      document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
      if (fine) window.addEventListener("pointermove", function (e) {
        mouse.x = e.clientX; mouse.y = e.clientY;
      }, { passive: true });
    })();

    /* ---------- 3. Cursor glow + nav scrolled state ---------- */
    if (fine) {
      var glow = document.createElement("div");
      glow.className = "sig-cursor";
      glow.setAttribute("aria-hidden", "true");
      document.body.appendChild(glow);
      var gx = -400, gy = -400, tx = -400, ty = -400, gRaf = null;
      function gLoop() {
        gx += (tx - gx) * 0.14; gy += (ty - gy) * 0.14;
        glow.style.transform = "translate(" + (gx - 170) + "px," + (gy - 170) + "px)";
        if (Math.abs(tx - gx) > 0.6 || Math.abs(ty - gy) > 0.6) gRaf = window.requestAnimationFrame(gLoop);
        else gRaf = null;
      }
      window.addEventListener("pointermove", function (e) {
        tx = e.clientX; ty = e.clientY;
        glow.classList.add("on");
        if (!gRaf) gRaf = window.requestAnimationFrame(gLoop);
      }, { passive: true });
      document.addEventListener("pointerleave", function () { glow.classList.remove("on"); });
    }
    var nav = document.querySelector(".nav");
    if (nav) {
      var onScroll = function () { nav.classList.toggle("sig-scrolled", window.scrollY > 40); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    /* ---------- 4. 3D tilt + spotlight (delegated: covers repo cards) ---------- */
    if (fine) {
      var TILT = ".card, .repo-card, .thumb, .skill-tile, .stat, .about-stat";
      var current = null, tRaf = null, lastEv = null;
      function applyTilt() {
        tRaf = null;
        if (!current || !lastEv) return;
        var r = current.getBoundingClientRect();
        if (!r.width) return;
        var px = (lastEv.clientX - r.left) / r.width;
        var py = (lastEv.clientY - r.top) / r.height;
        current.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        current.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        var max = current.classList.contains("card") ? 6 : 8;
        current.style.transform =
          "perspective(820px) rotateX(" + ((0.5 - py) * max).toFixed(2) + "deg)" +
          " rotateY(" + ((px - 0.5) * max).toFixed(2) + "deg) translateY(-5px)";
      }
      document.addEventListener("pointermove", function (e) {
        var el = e.target && e.target.closest ? e.target.closest(TILT) : null;
        if (el !== current) {
          if (current) { current.style.transform = ""; current.classList.remove("sig-tilt"); }
          current = el;
          if (current) current.classList.add("sig-tilt");
        }
        if (current) {
          lastEv = e;
          if (!tRaf) tRaf = window.requestAnimationFrame(applyTilt);
        }
      }, { passive: true });
      document.addEventListener("pointerleave", function () {
        if (current) { current.style.transform = ""; current.classList.remove("sig-tilt"); current = null; }
      });
    }

    /* ---------- 5. Heading underline sweep trigger ---------- */
    if ("IntersectionObserver" in window) {
      var hio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("sig-in"); hio.unobserve(en.target); }
        });
      }, { threshold: 0.35 });
      document.querySelectorAll(".section-head, .projects-top, .about-main, .bento .panel")
        .forEach(function (el) { hio.observe(el); });
    }

    if (!gsap) return; /* everything below is GSAP-only enhancement */

    /* ---------- 6. Split-text hero reveal ---------- */
    var h1 = document.querySelector(".hero h1");
    if (h1) {
      var label = h1.textContent.replace(/\s+/g, " ").trim();
      h1.setAttribute("aria-label", label);
      (function split(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.textContent.split("").forEach(function (ch) {
              if (ch === " ") { frag.appendChild(document.createTextNode(" ")); return; }
              var s = document.createElement("span");
              s.className = "sig-char";
              s.setAttribute("aria-hidden", "true");
              s.textContent = ch;
              frag.appendChild(s);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== "BR") {
            child.setAttribute("aria-hidden", "true");
            split(child);
          }
        });
      })(h1);
      gsap.from(h1.querySelectorAll(".sig-char"), {
        y: 54, autoAlpha: 0, rotateX: -72, transformOrigin: "50% 100%",
        duration: 0.85, stagger: 0.028, ease: "back.out(1.7)", delay: 0.12,
        clearProps: "transform,opacity,visibility"
      });
    }

    /* ---------- 7. Hero entrance + portrait parallax ---------- */
    var header = document.querySelector("header.nav");
    if (header) gsap.from(header, { y: -26, autoAlpha: 0, duration: 0.75, ease: "power3.out", clearProps: "all" });
    if (h1) h1.classList.add("in");
    var heroBits = document.querySelectorAll(".hero .welcome, .hero-sub, .hero-cta, .socials, .hero-stats");
    heroBits.forEach(function (el) { el.classList.add("in"); });
    if (heroBits.length) {
      gsap.from(heroBits, {
        y: 30, autoAlpha: 0, duration: 0.85, stagger: 0.11, ease: "power3.out", delay: 0.3,
        clearProps: "transform,opacity,visibility"
      });
    }
    var visual = document.querySelector(".hero-visual");
    if (visual) {
      visual.classList.add("in");
      gsap.from(visual, { scale: 0.92, autoAlpha: 0, duration: 1.05, ease: "power3.out", delay: 0.25, clearProps: "opacity,visibility" });
      if (fine) {
        var vx = gsap.quickTo(visual, "x", { duration: 0.6, ease: "power3.out" });
        var vy = gsap.quickTo(visual, "y", { duration: 0.6, ease: "power3.out" });
        var hero = document.querySelector(".hero");
        if (hero) {
          hero.addEventListener("pointermove", function (e) {
            var r = hero.getBoundingClientRect();
            vx(((e.clientX - r.left) / r.width - 0.5) * 16);
            vy(((e.clientY - r.top) / r.height - 0.5) * 12);
          });
          hero.addEventListener("pointerleave", function () { vx(0); vy(0); });
        }
      }
    }

    /* ---------- 8. ScrollTrigger reveals + parallax ---------- */
    if (hasST) {
      var targets = Array.prototype.slice.call(document.querySelectorAll(
        ".card, .panel:not(.projects-panel):not(.github-panel), .skill-tile, .thumb, .repo-card, .about-stat, .start-links a"
      )).filter(function (el) {
        var r = el.getBoundingClientRect();
        return r.width > 0 && !el.closest(".hero") && !el.classList.contains("reveal");
      });
      targets = targets.filter(function (el, i) {
        return !targets.some(function (o, j) { return j !== i && o.contains(el); });
      });
      if (targets.length) {
        gsap.set(targets, { y: 34, autoAlpha: 0, scale: 0.985 });
        window.ScrollTrigger.batch(targets, {
          start: "top 94%", once: true,
          onEnter: function (batch) {
            gsap.to(batch, {
              y: 0, autoAlpha: 1, scale: 1, duration: 0.8, stagger: 0.06,
              ease: "power3.out", overwrite: true,
              clearProps: "transform,opacity,visibility"
            });
          }
        });
        setTimeout(function () { /* safety: never leave content hidden */
          targets.forEach(function (el) {
            if (gsap.getProperty(el, "opacity") === 0) gsap.set(el, { clearProps: "transform,opacity,visibility" });
          });
        }, 4000);
        /* Filter/search changes layout: refresh + reveal shown cards */
        var refresh = function () {
          window.ScrollTrigger.refresh();
          document.querySelectorAll(".card:not([hidden])").forEach(function (c) {
            var r = c.getBoundingClientRect();
            if (r.top < window.innerHeight && gsap.getProperty(c, "opacity") === 0) {
              gsap.to(c, { y: 0, autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out", clearProps: "transform,opacity,visibility" });
            }
          });
        };
        document.querySelectorAll(".filter-btn").forEach(function (b) {
          b.addEventListener("click", function () { setTimeout(refresh, 60); });
        });
        var search = document.getElementById("projectSearch");
        if (search) search.addEventListener("input", function () { setTimeout(refresh, 120); });
      }
      /* Decorative orb parallax */
      document.querySelectorAll(".orb").forEach(function (orb, i) {
        gsap.to(orb, {
          y: i ? -70 : 90, ease: "none",
          scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.8 }
        });
      });
      /* Milestone badge pop on entry */
      var badge = document.querySelector(".milestone-badge");
      if (badge) gsap.from(badge, {
        scale: 0.6, autoAlpha: 0, duration: 0.7, ease: "back.out(2.2)",
        scrollTrigger: { trigger: badge, start: "top 92%", once: true },
        clearProps: "opacity,visibility"
      });
    }

    /* ---------- 9. Magnetic buttons (desktop) ---------- */
    if (fine) {
      document.querySelectorAll(".btn-primary, .nav-cta, .celebrate-btn, .start-links a")
        .forEach(function (btn) {
          var xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
          var yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });
          btn.addEventListener("pointermove", function (e) {
            var r = btn.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * 0.16);
            yTo((e.clientY - r.top - r.height / 2) * 0.26);
          });
          btn.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
        });
    }

    /* ---------- 10. Carousel slide transitions ---------- */
    var slideName = document.getElementById("slideName");
    if (slideName && "MutationObserver" in window) {
      var first = true;
      new MutationObserver(function () {
        if (first) { first = false; return; }
        var icon = document.getElementById("slideIcon");
        var body = document.querySelectorAll(".slide-body h3, .slide-kind, .slide-desc, .slide-chips, .slide-feats, .slide-actions");
        if (icon) gsap.fromTo(icon, { scale: 0.55, rotate: -10, autoAlpha: 0 },
          { scale: 1, rotate: 0, autoAlpha: 1, duration: 0.65, ease: "back.out(1.9)", clearProps: "transform,opacity,visibility" });
        if (body.length) gsap.fromTo(body, { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      }).observe(slideName, { childList: true, characterData: true, subtree: true });
    }
  });
})();
