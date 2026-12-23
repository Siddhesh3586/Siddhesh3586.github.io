/* Siddhesh Mahadik — portfolio behaviour.
   Nav scrollspy, reveals, counters, featured carousel, project filter+search,
   live GitHub repositories (api.github.com), contact copy-to-clipboard.
   Daily-build editors: project cards are static HTML in index.html; this
   script only filters/searches them. */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* ---------- mobile menu ---------- */
  var menuBtn = $("#menuBtn"), mobileMenu = $("#mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      var open = mobileMenu.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.textContent = open ? "✕" : "☰";
    });
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰";
      });
    });
  }

  /* ---------- scrollspy ---------- */
  var spyLinks = $$(".nav-links a, .mobile-menu a");
  var spySections = ["home", "about", "projects", "skills", "experience", "contact"]
    .map(function (id) { return document.getElementById(id); }).filter(Boolean);
  function setActive(id) {
    spyLinks.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + id);
    });
  }
  if ("IntersectionObserver" in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-38% 0px -55% 0px" });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- reveal on scroll ---------- */
  var revealItems = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var sibs = $$(".reveal", el.parentElement);
        el.style.transitionDelay = Math.min(Math.max(sibs.indexOf(el), 0), 6) * 80 + "ms";
        el.classList.add("in");
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    revealItems.forEach(function (el) { io.observe(el); });
  }

  /* ---------- count-up stats (scoped: never the milestone block) ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduced) { el.textContent = target; return; }
    var start = null, dur = 1150;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$(".stat [data-count]");
  if ("IntersectionObserver" in window && !reduced) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else { counters.forEach(countUp); }

  /* ---------- scroll progress ---------- */
  var bar = $("#progress"), ticking = false;
  function updateBar() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (bar) bar.style.transform = "scaleX(" + p + ")";
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  updateBar();

  /* ---------- confetti (milestone celebrate) ---------- */
  var confettiColors = ["#a855f7", "#7c3aed", "#d8b4fe", "#f5f0ff", "#c084fc"];
  var confettiCanvas = null, confettiCtx = null, confettiRaf = null;
  function burstConfetti() {
    if (reduced) return;
    if (!confettiCanvas) {
      confettiCanvas = document.createElement("canvas");
      confettiCanvas.id = "confettiCanvas";
      confettiCanvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(confettiCanvas);
      confettiCtx = confettiCanvas.getContext("2d");
    }
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    var parts = [];
    for (var i = 0; i < 150; i++) {
      parts.push({
        x: Math.random() * confettiCanvas.width,
        y: -20 - Math.random() * confettiCanvas.height * 0.35,
        w: 6 + Math.random() * 7, h: 8 + Math.random() * 9,
        vy: 2.4 + Math.random() * 3.4, vx: -1.6 + Math.random() * 3.2,
        rot: Math.random() * Math.PI, vr: -0.12 + Math.random() * 0.24,
        color: confettiColors[i % confettiColors.length]
      });
    }
    var t0 = null;
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    function frame(ts) {
      if (!t0) t0 = ts;
      var done = ts - t0 > 3400;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      parts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate(p.rot);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        confettiCtx.restore();
      });
      if (!done) confettiRaf = requestAnimationFrame(frame);
      else confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
    confettiRaf = requestAnimationFrame(frame);
  }
  var celebrateBtn = $("#celebrateBtn");
  if (celebrateBtn) celebrateBtn.addEventListener("click", burstConfetti);
  try {
    if (!reduced && !sessionStorage.getItem("portfolio-celebrated")) {
      sessionStorage.setItem("portfolio-celebrated", "1");
      setTimeout(burstConfetti, 650);
    }
  } catch (e) { /* private mode: skip */ }

  /* ---------- about know more ---------- */
  var knowBtn = $("#knowMoreBtn"), aboutMore = $("#aboutMore");
  if (knowBtn && aboutMore) {
    knowBtn.addEventListener("click", function () {
      var show = aboutMore.hidden;
      aboutMore.hidden = !show;
      knowBtn.textContent = show ? "Show less ↑" : "Know More →";
      knowBtn.setAttribute("aria-expanded", show ? "true" : "false");
    });
  }

  /* ---------- featured carousel ---------- */
  var FEATURED = [
    { name: "NEXUS AI", kind: "Autonomous Backend Agent", icon: "🤖",
      desc: "Command a website backend in plain English — NEXUS plans, checks permissions, executes, verifies and audit-logs every action. Destructive actions wait in the Approval Center for a human yes.",
      chips: ["JavaScript", "AI Agent", "Supabase", "Cloudflare Worker"],
      feats: ["Approval Center for risky actions", "Full audit log", "Live API health checks", "English + Hinglish commands"],
      live: "https://siddhesh3586.github.io/nexus-ai/", code: "https://github.com/Siddhesh3586/nexus-ai" },
    { name: "FlatLink", kind: "WhatsApp Real Estate SaaS", icon: "🏠",
      desc: "Your Property. Your Website. Instantly. Agents send property photos and details on WhatsApp, extraction builds a professional property page with a shareable link, dashboard and leads included.",
      chips: ["JavaScript", "WhatsApp API", "Supabase", "SaaS"],
      feats: ["Instant property pages", "Shareable links", "Agent dashboard + leads", "Webhook backend included"],
      live: "https://siddhesh3586.github.io/flatlink/", code: "https://github.com/Siddhesh3586/flatlink" },
    { name: "PyForge", kind: "Learn Python from Zero", icon: "🐍",
      desc: "Never coded before? Start here. 13 child-simple lessons with real Python running in the browser, auto-checked exercises, daily challenge, badges, flashcards and account login with cloud progress sync.",
      chips: ["Python", "Pyodide", "Supabase Auth", "PWA"],
      feats: ["Real Python in browser", "Login + cloud sync", "Daily challenge + badges", "Installable, offline lessons"],
      live: "https://siddhesh3586.github.io/pyforge-learn-python/", code: "https://github.com/Siddhesh3586/pyforge-learn-python" },
    { name: "VIRALCUT AI", kind: "AI Video Clipping Platform", icon: "✂️",
      desc: "Mobile-first clipping studio: paste a long video link, choose clip count, duration, ratio and caption style, and get ranked clips with viral scores, an editor and a projects dashboard.",
      chips: ["JavaScript", "Mobile-first UI", "AI API Ready", "Supabase Schema"],
      feats: ["Viral-score ranking", "Caption styles", "Clip editor", "Backend adapter included"],
      live: "https://siddhesh3586.github.io/viralcut-ai/", code: "https://github.com/Siddhesh3586/viralcut-ai" },
    { name: "ClipForge", kind: "Clipping Agency Website", icon: "🎬",
      desc: "A premium agency site for short-form clipping: services, same-day delivery, transparent monthly pricing with a first-month offer, and WhatsApp-first booking for creators of every kind.",
      chips: ["HTML5", "CSS3", "JavaScript", "WhatsApp Booking"],
      feats: ["Same-day delivery", "Clear pricing plans", "Creator-first copy", "Mobile-first design"],
      live: "https://siddhesh3586.github.io/clipforge-clipping/", code: "https://github.com/Siddhesh3586/clipforge-clipping" },
    { name: "GlyphCast", kind: "ASCII Video Studio", icon: "▚",
      desc: "Turn video, webcam and images into live ASCII art — five character sets, five colour modes, presets, PNG snapshots and WebM recording, 100% in-browser with a smooth mobile engine.",
      chips: ["Canvas", "Webcam", "JavaScript", "Creative Coding"],
      feats: ["Live webcam ASCII", "Auto-quality smooth mode", "Record WebM clips", "No uploads, private by design"],
      live: "https://siddhesh3586.github.io/ascii-video-studio/", code: "https://github.com/Siddhesh3586/ascii-video-studio" }
  ];
  var slideEls = {
    icon: $("#slideIcon"), coverName: $("#slideCoverName"), name: $("#slideName"),
    kind: $("#slideKind"), desc: $("#slideDesc"), chips: $("#slideChips"),
    feats: $("#slideFeats"), live: $("#slideLive"), code: $("#slideCode"),
    count: $("#slideCount"), thumbs: $("#thumbs"), carousel: $("#carousel")
  };
  var slideIdx = 0, autoTimer = null;
  function wrapIndex(i, n) { return ((i % n) + n) % n; }
  function renderSlide(i) {
    slideIdx = wrapIndex(i, FEATURED.length);
    var f = FEATURED[slideIdx];
    if (!slideEls.name) return;
    slideEls.icon.textContent = f.icon;
    slideEls.coverName.textContent = f.name;
    slideEls.name.textContent = f.name;
    slideEls.kind.textContent = f.kind;
    slideEls.desc.textContent = f.desc;
    slideEls.count.textContent = (slideIdx + 1) + " / " + FEATURED.length;
    slideEls.live.href = f.live;
    slideEls.code.href = f.code;
    slideEls.chips.textContent = "";
    f.chips.forEach(function (c) {
      var s = document.createElement("span"); s.className = "chip"; s.textContent = c;
      slideEls.chips.appendChild(s);
    });
    slideEls.feats.textContent = "";
    f.feats.forEach(function (t) {
      var li = document.createElement("li"); li.textContent = t;
      slideEls.feats.appendChild(li);
    });
    $$(".thumb", slideEls.thumbs).forEach(function (t, ti) {
      t.classList.toggle("active", ti === slideIdx);
      t.setAttribute("aria-pressed", ti === slideIdx ? "true" : "false");
    });
  }
  function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }
  function startAuto() {
    stopAuto();
    if (reduced) return;
    autoTimer = setInterval(function () { renderSlide(slideIdx + 1); }, 6000);
  }
  if (slideEls.thumbs) {
    FEATURED.forEach(function (f, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "thumb";
      b.setAttribute("aria-label", "Show featured project " + f.name);
      var ic = document.createElement("span"); ic.className = "t-icon"; ic.textContent = f.icon;
      var nm = document.createElement("b"); nm.textContent = f.name;
      var kd = document.createElement("span"); kd.textContent = f.kind;
      b.appendChild(ic); b.appendChild(nm); b.appendChild(kd);
      b.addEventListener("click", function () { renderSlide(i); startAuto(); });
      slideEls.thumbs.appendChild(b);
    });
    renderSlide(0);
    startAuto();
    var prev = $("#carPrev"), next = $("#carNext");
    if (prev) prev.addEventListener("click", function () { renderSlide(slideIdx - 1); startAuto(); });
    if (next) next.addEventListener("click", function () { renderSlide(slideIdx + 1); startAuto(); });
    if (slideEls.carousel) {
      slideEls.carousel.addEventListener("mouseenter", stopAuto);
      slideEls.carousel.addEventListener("mouseleave", startAuto);
      slideEls.carousel.addEventListener("focusin", stopAuto);
      slideEls.carousel.addEventListener("focusout", startAuto);
      slideEls.carousel.addEventListener("keydown", function (e) {
        if (e.key === "ArrowLeft") { renderSlide(slideIdx - 1); startAuto(); }
        if (e.key === "ArrowRight") { renderSlide(slideIdx + 1); startAuto(); }
      });
    }
  }

  /* ---------- project filter + search ---------- */
  var filterBtns = $$(".filter-btn");
  var projectCards = $$("#projectGrid .card");
  var showing = $("#showing"), searchInput = $("#projectSearch"), noResults = $("#noResults");
  var activeFilter = "all";
  function applyFilter() {
    var q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var n = 0;
    projectCards.forEach(function (card) {
      var catOk = activeFilter === "all" || card.getAttribute("data-category") === activeFilter;
      var qOk = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      var show = catOk && qOk;
      card.hidden = !show;
      if (show) { n++; card.style.transitionDelay = "0ms"; card.classList.add("in"); }
    });
    if (showing) {
      showing.textContent = (activeFilter === "all" && !q)
        ? "Showing all " + n + " projects"
        : "Showing " + n + " project" + (n === 1 ? "" : "s");
    }
    if (noResults) noResults.hidden = n !== 0;
  }
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      applyFilter();
    });
  });
  if (searchInput) searchInput.addEventListener("input", applyFilter);

  /* ---------- GitHub repositories (live API) ---------- */
  var GH_USER = "Siddhesh3586";
  var repoGrid = $("#repoGrid"), ghMeta = $("#ghMeta"), ghError = $("#ghError"),
      ghErrorText = $("#ghErrorText"), refreshBtn = $("#ghRefresh"),
      repoSearch = $("#repoSearch"), ghMoreBtn = $("#ghMore"), ghMoreWrap = $("#ghMoreWrap");
  var allRepos = [], repoLimit = 12, repoQuery = "";
  var LANG_COLORS = { JavaScript: "#f1e05a", Python: "#3572A5", HTML: "#e34c26",
    CSS: "#563d7c", Java: "#b07219", TypeScript: "#3178c6", Shell: "#89e051" };

  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  }
  /* Pure-ish transform, unit-tested with mocked API JSON. Forks are kept
     but badged; archived repos are dropped from the showcase list. */
  function normalizeRepos(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (r) { return r && !r.archived && r.name; }).map(function (r) {
      var home = typeof r.homepage === "string" ? r.homepage.trim() : "";
      if (home && !/^https?:\/\//i.test(home)) home = "https://" + home;
      return {
        name: String(r.name),
        desc: r.description ? String(r.description) : "No description yet — open the repo to explore the code.",
        lang: r.language ? String(r.language) : "",
        stars: r.stargazers_count | 0, forks: r.forks_count | 0,
        updated: r.updated_at || "", fork: !!r.fork,
        code: String(r.html_url || ("https://github.com/" + GH_USER + "/" + r.name)),
        live: home
      };
    });
  }
  function repoCard(r) {
    var card = document.createElement("article");
    card.className = "repo-card";
    var h = document.createElement("h3");
    var a = document.createElement("a");
    a.href = r.code; a.target = "_blank"; a.rel = "noopener"; a.textContent = r.name;
    h.appendChild(a);
    if (r.fork) {
      var fb = document.createElement("span");
      fb.className = "fork-badge"; fb.textContent = "Fork";
      h.appendChild(document.createTextNode(" "));
      h.appendChild(fb);
    }
    var p = document.createElement("p");
    p.className = "repo-desc"; p.textContent = r.desc;
    var meta = document.createElement("div");
    meta.className = "repo-meta";
    if (r.lang) {
      var lang = document.createElement("span");
      var dot = document.createElement("span");
      dot.className = "lang-dot";
      dot.style.background = LANG_COLORS[r.lang] || "#a855f7";
      lang.appendChild(dot);
      lang.appendChild(document.createTextNode(r.lang));
      meta.appendChild(lang);
    }
    var stars = document.createElement("span");
    stars.textContent = "★ " + r.stars;
    var forks = document.createElement("span");
    forks.textContent = "⑂ " + r.forks;
    meta.appendChild(stars); meta.appendChild(forks);
    if (r.updated) {
      var upd = document.createElement("span");
      upd.textContent = "Updated " + fmtDate(r.updated);
      meta.appendChild(upd);
    }
    var links = document.createElement("div");
    links.className = "repo-links";
    if (r.live) {
      var live = document.createElement("a");
      live.href = r.live; live.target = "_blank"; live.rel = "noopener";
      live.textContent = "Live ↗";
      links.appendChild(live);
    }
    var code = document.createElement("a");
    code.href = r.code; code.target = "_blank"; code.rel = "noopener";
    code.textContent = "Code";
    links.appendChild(code);
    card.appendChild(h); card.appendChild(p); card.appendChild(meta); card.appendChild(links);
    return card;
  }
  function renderRepos() {
    if (!repoGrid) return;
    var filtered = allRepos.filter(function (r) {
      return !repoQuery ||
        (r.name + " " + r.desc + " " + r.lang).toLowerCase().indexOf(repoQuery) !== -1;
    });
    repoGrid.textContent = "";
    filtered.slice(0, repoLimit).forEach(function (r) { repoGrid.appendChild(repoCard(r)); });
    if (!filtered.length && allRepos.length) {
      var none = document.createElement("p");
      none.className = "no-results";
      none.textContent = "No repositories match your search.";
      repoGrid.appendChild(none);
    }
    if (ghMoreWrap) ghMoreWrap.style.display = filtered.length > repoLimit ? "" : "none";
    if (ghMoreBtn) {
      ghMoreBtn.textContent = repoLimit >= filtered.length
        ? "Show less" : "Show more repositories (" + (filtered.length - repoLimit) + " more)";
    }
  }
  function showSkeletons() {
    if (!repoGrid) return;
    repoGrid.textContent = "";
    for (var i = 0; i < 6; i++) {
      var s = document.createElement("div");
      s.className = "skeleton"; s.setAttribute("aria-hidden", "true");
      repoGrid.appendChild(s);
    }
  }
  function loadRepos() {
    if (!repoGrid) return;
    showSkeletons();
    if (ghError) ghError.hidden = true;
    if (refreshBtn) { refreshBtn.disabled = true; refreshBtn.textContent = "Syncing…"; }
    fetch("https://api.github.com/users/" + GH_USER + "/repos?per_page=100&sort=updated", {
      headers: { "Accept": "application/vnd.github+json" }
    }).then(function (res) {
      if (!res.ok) throw new Error("GitHub API " + res.status);
      return res.json();
    }).then(function (data) {
      allRepos = normalizeRepos(data);
      repoLimit = 12;
      renderRepos();
      if (ghMeta) {
        ghMeta.textContent = "";
        var b = document.createElement("b");
        b.textContent = allRepos.length + " public repositories";
        ghMeta.appendChild(b);
        ghMeta.appendChild(document.createTextNode(
          " · synced live from GitHub at " +
          new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })));
      }
    }).catch(function (err) {
      repoGrid.textContent = "";
      if (ghMeta) ghMeta.textContent = "Could not sync repositories just now.";
      if (ghError) {
        ghError.hidden = false;
        if (ghErrorText) {
          ghErrorText.textContent = "GitHub did not respond (" + err.message +
            "). This can happen when the free API rate limit is hit. " +
            "Your projects above are unaffected — retry in a bit, or browse everything directly on GitHub.";
        }
      }
    }).then(function () {
      if (refreshBtn) { refreshBtn.disabled = false; refreshBtn.textContent = "↻ Refresh"; }
    });
  }
  if (refreshBtn) refreshBtn.addEventListener("click", loadRepos);
  var retryBtn = $("#ghRetry");
  if (retryBtn) retryBtn.addEventListener("click", loadRepos);
  if (repoSearch) repoSearch.addEventListener("input", function () {
    repoQuery = repoSearch.value.trim().toLowerCase();
    repoLimit = 12;
    renderRepos();
  });
  if (ghMoreBtn) ghMoreBtn.addEventListener("click", function () {
    var total = allRepos.filter(function (r) {
      return !repoQuery ||
        (r.name + " " + r.desc + " " + r.lang).toLowerCase().indexOf(repoQuery) !== -1;
    }).length;
    repoLimit = repoLimit >= total ? 12 : repoLimit + 12;
    renderRepos();
  });
  loadRepos();

  /* ---------- contact form: compose + copy (honest, no fake send) ---------- */
  var form = $("#contactForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#cfName").value.trim();
      var email = $("#cfEmail").value.trim();
      var msg = $("#cfMessage").value.trim();
      var status = $("#formStatus"), sendVia = $("#sendVia");
      if (!name || !msg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        status.textContent = "Please add your name, a valid email and a short message.";
        return;
      }
      var text = "Hi Siddhesh, I'm " + name + " (" + email + ").\n\n" + msg;
      function copied() {
        status.textContent = "✓ Message copied! Now paste it to me on GitHub or Instagram — I reply fast.";
        if (sendVia) sendVia.classList.add("show");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(copied).catch(function () {
          status.textContent = "Copy failed — select and copy your message manually, then send it via GitHub or Instagram below.";
          if (sendVia) sendVia.classList.add("show");
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text; document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); copied(); }
        catch (err) { status.textContent = "Copy failed — please copy your message manually."; }
        document.body.removeChild(ta);
      }
    });
  }
  var getInTouch = $("#getInTouchBtn");
  if (getInTouch) getInTouch.addEventListener("click", function () {
    var target = $("#contact");
    if (target) target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    setTimeout(function () { var n = $("#cfName"); if (n) n.focus({ preventScroll: true }); }, reduced ? 50 : 650);
  });

  /* ---------- back to top ---------- */
  var toTop = $("#toTopBtn");
  if (toTop) toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  /* exposed for QA unit tests */
  window.__portfolioQA = { normalizeRepos: normalizeRepos, wrapIndex: wrapIndex, FEATURED: FEATURED };
})();
