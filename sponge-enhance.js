/* SpongeBlock visual enhancement layer
   Add before </body> in index.html:  <script src="sponge-enhance.js" defer></script>
   Touches only presentation. Simulator, GIS, Gemini and chart logic are untouched. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Styles ---------- */
  var css = `
  /* Cards: one calm elevation system instead of flat borders */
  body .hc-card{box-shadow:0 1px 2px rgba(11,31,42,.05),0 14px 32px -18px rgba(11,31,42,.22);border-radius:1.1rem}
  body #paradox article.hc-card{border-top:3px solid var(--acc,#0D9488);transition:transform .25s ease,box-shadow .25s ease}
  body #paradox article.hc-card:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(11,31,42,.06),0 22px 40px -18px rgba(11,31,42,.3)}
  #paradox article:nth-of-type(1){--acc:#EA580C}
  #paradox article:nth-of-type(2){--acc:#0284C7}
  #paradox article:nth-of-type(3){--acc:#EA580C}
  #paradox article:nth-of-type(4){--acc:#0D9488}

  /* Hero */
  .sb-rain{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
  #hero .grid>div{background-image:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.015));
    box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 18px 40px -24px rgba(0,0,0,.6)}
  #hero .grid p.font-mono{font-variant-numeric:tabular-nums;letter-spacing:-.02em}
  #hero h1{text-wrap:balance}

  /* Section rhythm */
  body section{scroll-margin-top:4.5rem}
  body h2.font-display{letter-spacing:-.025em;text-wrap:balance}

  /* Nav: reading progress + active section */
  .sb-progress{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);
    background:linear-gradient(90deg,#0D9488,#0284C7,#16A34A);z-index:60;pointer-events:none}
  nav[aria-label="Primary Navigation"] a{position:relative}
  nav[aria-label="Primary Navigation"] a::after{content:"";position:absolute;left:.7rem;right:.7rem;bottom:.2rem;height:2px;border-radius:2px;
    background:#5EEAD4;transform:scaleX(0);transition:transform .25s ease}
  nav[aria-label="Primary Navigation"] a.sb-active{color:#fff;background:rgba(255,255,255,.08)}
  nav[aria-label="Primary Navigation"] a.sb-active::after{transform:scaleX(1)}

  /* Sliders: branded track and thumb */
  body input[type=range]{-webkit-appearance:none;appearance:none;height:6px;border-radius:999px;
    background:linear-gradient(90deg,rgba(13,148,136,.28),rgba(2,132,199,.28));outline-offset:6px}
  body input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;
    background:#0D9488;border:3px solid #fff;box-shadow:0 1px 4px rgba(11,31,42,.45)}
  body input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#0D9488;border:3px solid #fff;box-shadow:0 1px 4px rgba(11,31,42,.45)}

  /* Buttons respond to touch/click */
  body button:not(:disabled){transition:transform .12s ease,background-color .2s ease,box-shadow .2s ease,opacity .2s ease}
  body button:not(:disabled):active{transform:scale(.97)}

  /* Placement studio and charts */
  #studioCanvasWrapper{box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
  #splitHandle>div{box-shadow:0 0 0 6px rgba(13,148,136,.25),0 6px 16px rgba(0,0,0,.4)}
  #hydrologySection canvas,#hydrology-section canvas{border-radius:.5rem}

  /* KPI values pulse briefly when the simulation changes them */
  @keyframes sbFlash{0%{background:rgba(13,148,136,.28);box-shadow:0 0 0 6px rgba(13,148,136,.28)}100%{background:transparent;box-shadow:0 0 0 6px transparent}}
  .sb-flash{animation:sbFlash .9s ease-out;border-radius:.5rem}

  /* Toasts and formula panel */
  #toastContainer>*{border-radius:.9rem;box-shadow:0 14px 34px -12px rgba(11,31,42,.5)}
  #formulaBreakdown{background:rgba(255,255,255,.04);border-radius:.75rem;padding:.75rem}

  /* Accessibility modes win over decoration */
  body.high-contrast .sb-rain,body.high-contrast .sb-progress{display:none}
  body.high-contrast .hc-card,body.high-contrast #paradox article.hc-card{box-shadow:none}
  @media (prefers-reduced-motion:reduce){
    .sb-rain{display:none}.sb-flash{animation:none}
    body #paradox article.hc-card:hover{transform:none}
  }`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- 2. Hero: rain meets two kinds of ground ---------- */
  function heroRain() {
    var hero = document.getElementById('hero');
    if (!hero || reduce) return;
    var c = document.createElement('canvas');
    c.className = 'sb-rain';
    c.setAttribute('aria-hidden', 'true');
    hero.insertBefore(c, hero.firstChild);
    var x = c.getContext('2d'), W, H, G, drops = [], fx = [], on = true;

    function size() {
      var r = hero.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; G = H - 30;
      c.width = W * d; c.height = H * d;
      x.setTransform(d, 0, 0, d, 0, 0);
    }
    function ground() {
      var m = W * 0.5;
      x.fillStyle = 'rgba(148,163,184,.30)'; x.fillRect(0, G, m, 3);               // sealed concrete
      var g = x.createLinearGradient(m, 0, W, 0);
      g.addColorStop(0, 'rgba(13,148,136,.55)'); g.addColorStop(1, 'rgba(22,163,74,.55)');
      x.fillStyle = g; x.fillRect(m, G, W - m, 3);                                   // permeable ground
      var s = x.createLinearGradient(0, G, 0, H);
      s.addColorStop(0, 'rgba(13,148,136,.16)'); s.addColorStop(1, 'rgba(13,148,136,0)');
      x.fillStyle = s; x.fillRect(m, G + 3, W - m, H - G);
    }
    function tick() {
      if (!on) return;
      x.clearRect(0, 0, W, H);
      ground();
      var P = window.__sbPtr, hr = P ? hero.getBoundingClientRect() : null,
          px = P ? P.x - hr.left : -999, py = P ? P.y - hr.top : -999;
      if (drops.length < W / 14 && Math.random() < 0.7) {
        drops.push({ x: Math.random() * W, y: -10, v: 5 + Math.random() * 4, l: 8 + Math.random() * 10 });
      }
      x.lineWidth = 1.2; x.strokeStyle = 'rgba(165,243,252,.28)';
      x.beginPath();
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i]; d.y += d.v;
        var dx = d.x - px, dy = d.y - py, q = dx * dx + dy * dy;
        if (q < 12100) { var f = (1 - q / 12100) * 3.6; d.x += dx >= 0 ? f : -f; }   // cursor works like an umbrella
        x.moveTo(d.x, d.y - d.l); x.lineTo(d.x, d.y);
        if (d.y >= G) {
          if (d.x < W * 0.5) fx.push({ k: 'r', x: d.x, r: 1, a: 0.5 });             // splash, water stays on the surface
          else fx.push({ k: 's', x: d.x, h: 0, a: 0.55 });                           // water soaks in
          drops.splice(i, 1);
        }
      }
      x.stroke();
      for (var j = fx.length - 1; j >= 0; j--) {
        var f = fx[j];
        if (f.k === 'r') {
          f.r += 0.9; f.a -= 0.018;
          x.strokeStyle = 'rgba(251,191,36,' + Math.max(f.a, 0) + ')';
          x.beginPath(); x.ellipse(f.x, G, f.r * 2.2, f.r * 0.5, 0, 0, 6.283); x.stroke();
        } else {
          f.h += 1.1; f.a -= 0.014;
          x.fillStyle = 'rgba(94,234,212,' + Math.max(f.a, 0) + ')';
          x.fillRect(f.x - 0.75, G + 3, 1.5, f.h);
        }
        if (f.a <= 0) fx.splice(j, 1);
      }
      requestAnimationFrame(tick);
    }
    size();
    window.addEventListener('resize', size);
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting;
      if (vis && !on) { on = true; requestAnimationFrame(tick); } else if (!vis) on = false;
    }).observe(hero);
    requestAnimationFrame(tick);
  }

  /* ---------- 3. Hero stats count up once on load ---------- */
  function countUp() {
    if (reduce) return;
    document.querySelectorAll('#hero .grid p.font-mono').forEach(function (p) {
      var n = p.firstChild;
      if (!n || n.nodeType !== 3) return;
      var src = n.textContent, re = /\d+(\.\d+)?/g, t0 = performance.now(), D = 1400;
      if (!re.test(src)) return;
      (function f(t) {
        var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        n.textContent = k < 1 ? src.replace(/\d+(\.\d+)?/g, function (m) {
          var v = parseFloat(m) * e; return m.indexOf('.') > -1 ? v.toFixed(1) : Math.round(v);
        }) : src;
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  /* ---------- 4. Reading progress + active nav link ---------- */
  function navFx() {
    var bar = document.createElement('div');
    bar.className = 'sb-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var h = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
        ticking = false;
      });
    }, { passive: true });

    var links = document.querySelectorAll('nav[aria-label="Primary Navigation"] a');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('sb-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('section[id]').forEach(function (s) { io.observe(s); });
  }

  /* ---------- 5. KPI cards flash when the simulation updates them ---------- */
  function kpiFlash() {
    ['kpiQBefore', 'kpiQAfter', 'kpiStormDiverted', 'kpiAnnualRecharge', 'kpiTotalCost',
     'kpiCooling', 'kpiFiltration', 'kpiRunoffCutBadge', 'kpiTankersBadge'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var last = el.textContent, first = true;
      new MutationObserver(function () {
        if (el.textContent === last) return;
        last = el.textContent;
        if (first) { first = false; return; }                // skip the initial render
        el.classList.remove('sb-flash'); void el.offsetWidth; el.classList.add('sb-flash');
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }

  function init() { heroRain(); countUp(); navFx(); kpiFlash(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===================== Refinement pass 2 ===================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Chart.js theming: applied before the app builds its charts on window load */
  if (window.Chart) {
    try {
      var D = Chart.defaults;
      D.font.family = 'Inter, sans-serif'; D.font.size = 11; D.color = '#52646d';
      D.borderColor = 'rgba(11,31,42,.07)';
      D.animation.duration = reduce ? 0 : 800; D.animation.easing = 'easeOutQuart';
      var t = D.plugins.tooltip;
      t.backgroundColor = '#0B1F2A'; t.cornerRadius = 10; t.padding = 10; t.boxPadding = 4;
      t.titleFont = { family: 'Plus Jakarta Sans, Inter, sans-serif', weight: '700' };
      var l = D.plugins.legend.labels; l.usePointStyle = true; l.boxWidth = 8; l.boxHeight = 8;
    } catch (e) {}
  }

  /* Faint topographic contours behind the map and simulation sections */
  var contour = "<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><g fill='none' stroke='rgba(13,148,136,.10)' stroke-width='1.2'>" +
    "<path id='a' d='M60 300C60 180 180 90 320 100C470 110 560 220 540 340C520 470 380 540 240 520C120 500 60 410 60 300Z'/>" +
    "<path d='M60 300C60 180 180 90 320 100C470 110 560 220 540 340C520 470 380 540 240 520C120 500 60 410 60 300Z' transform='translate(300 300) scale(.78) translate(-300 -300)'/>" +
    "<path d='M60 300C60 180 180 90 320 100C470 110 560 220 540 340C520 470 380 540 240 520C120 500 60 410 60 300Z' transform='translate(300 300) scale(.56) translate(-300 -300)'/>" +
    "<path d='M60 300C60 180 180 90 320 100C470 110 560 220 540 340C520 470 380 540 240 520C120 500 60 410 60 300Z' transform='translate(300 300) scale(.34) translate(-300 -300)'/>" +
    "</g></svg>";
  var contourUrl = 'url("data:image/svg+xml,' + encodeURIComponent(contour) + '")';

  var css = `
  /* Texture */
  body #gis-section,body #hydrology-section{background-image:${contourUrl};background-size:600px 600px}
  body.high-contrast section{background-image:none !important}

  /* Scrollbar */
  html{scrollbar-color:#0D9488 #E7EEEC;scrollbar-width:thin}
  ::-webkit-scrollbar{width:10px;height:10px}
  ::-webkit-scrollbar-track{background:#E7EEEC}
  ::-webkit-scrollbar-thumb{background:#0D9488;border-radius:8px;border:2px solid #E7EEEC}

  /* KPI cards: coloured left edge says what each metric is */
  body #hydrology-section .grid.mb-8>.hc-card{
    box-shadow:inset 4px 0 0 var(--k,#0D9488),0 1px 2px rgba(11,31,42,.05),0 14px 32px -18px rgba(11,31,42,.22)}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(1){--k:#0D9488}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(2){--k:#0284C7}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(3){--k:#16A34A}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(4){--k:#0B1F2A}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(5){--k:#EA580C}
  #hydrology-section .grid.mb-8>.hc-card:nth-child(6){--k:#0D9488}
  #hydrology-section .grid.mb-8>.hc-card [class*="text-3xl"]{letter-spacing:-.03em;font-variant-numeric:tabular-nums}

  /* Map: calmer tiles, softer popups, readable hotspot chips */
  .leaflet-container{font-family:Inter,sans-serif}
  .leaflet-tile-pane{filter:saturate(.7) contrast(1.04) hue-rotate(-6deg)}
  .leaflet-popup-content-wrapper{border-radius:.9rem;box-shadow:0 14px 34px -12px rgba(11,31,42,.45)}
  .leaflet-popup-content{font-size:12px;line-height:1.45}
  body #hotspotQuickList>*{border:1px solid rgba(234,88,12,.35);background:rgba(234,88,12,.07);color:#9A3412;
    border-radius:999px;padding:.25rem .7rem;font-size:.7rem;font-weight:600;cursor:pointer;transition:background .2s,color .2s}
  body #hotspotQuickList>*:hover{background:#EA580C;color:#fff}

  /* Proposal reads like a document (matches the app's own h3 / h4 / li markup) */
  #proposalContent{background:#fff;font-size:.85rem;line-height:1.65;box-shadow:inset 0 0 0 1px #DCE4E2}
  #proposalContent h3{letter-spacing:-.01em}
  #proposalContent li{margin:.25rem 0 .25rem 1.1rem}
  #proposalContent li::marker{color:#0D9488}
  #proposalContent strong{color:#0B1F2A}

  /* Toasts slide in when an action completes */
  @keyframes sbToastIn{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
  #toastContainer>*{animation:sbToastIn .35s cubic-bezier(.2,.9,.3,1.2)}

  /* Footer */
  body footer{border-top:3px solid transparent;border-image:linear-gradient(90deg,#0D9488,#0284C7,#16A34A) 1}

  /* Back to top */
  .sb-top{position:fixed;left:1rem;bottom:1rem;z-index:45;width:44px;height:44px;border-radius:50%;border:0;cursor:pointer;
    background:#0B1F2A;color:#5EEAD4;display:flex;align-items:center;justify-content:center;
    box-shadow:0 10px 24px -8px rgba(11,31,42,.6),0 0 0 1px rgba(255,255,255,.12);
    opacity:0;transform:translateY(12px);pointer-events:none;transition:opacity .25s,transform .25s}
  .sb-top.show{opacity:1;transform:none;pointer-events:auto}
  body.high-contrast .sb-top{background:#FACC15;color:#000}
  @media print{.sb-top{display:none}}
  @media (prefers-reduced-motion:reduce){#toastContainer>*{animation:none}}`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css-2';
  st.textContent = css;
  document.head.appendChild(st);

  function backToTop() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sb-top'; b.setAttribute('aria-label', 'Back to top');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    document.body.appendChild(b);
    window.addEventListener('scroll', function () { b.classList.toggle('show', window.scrollY > 900); }, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', backToTop);
  else backToTop();
})();

/* ===================== Animation pass 3 ===================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // every animation below is skipped for reduced-motion users

  var css = `
  /* Hero: one staged entrance on page load */
  @keyframes sbRise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}
  #hero .max-w-4xl>*{animation:sbRise .85s cubic-bezier(.2,.7,.2,1) backwards}
  #hero .max-w-4xl>*:nth-child(1){animation-delay:.05s}
  #hero .max-w-4xl>*:nth-child(2){animation-delay:.18s}
  #hero .max-w-4xl>*:nth-child(3){animation-delay:.32s}
  #hero .max-w-4xl>*:nth-child(4){animation-delay:.46s}
  #hero .grid>div{animation:sbRise .85s cubic-bezier(.2,.7,.2,1) backwards;transition:transform .25s ease}
  #hero .grid>div:nth-child(1){animation-delay:.6s}
  #hero .grid>div:nth-child(2){animation-delay:.7s}
  #hero .grid>div:nth-child(3){animation-delay:.8s}
  #hero .grid>div:nth-child(4){animation-delay:.9s}
  #hero .grid>div:hover{transform:translateY(-4px)}

  /* Headline gradient drifts slowly like light on water */
  @keyframes sbShimmer{from{background-position:0% 50%}to{background-position:100% 50%}}
  #hero h1 span{background-size:220% 100%;animation:sbShimmer 7s ease-in-out infinite alternate}

  /* Primary call to action pulses a few times, then rests */
  @keyframes sbPulse{0%{box-shadow:0 0 0 0 rgba(13,148,136,.55)}70%,100%{box-shadow:0 0 0 16px rgba(13,148,136,0)}}
  #hero a[href="#studio-section"]{animation:sbPulse 2.4s ease-out 2.5s 4}

  /* Logo droplet floats gently */
  @keyframes sbFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}
  header a[aria-label="SpongeBlock Home"] svg{animation:sbFloat 4s ease-in-out infinite}

  /* Before/after handle invites a drag until the first touch */
  @keyframes sbRing{0%{box-shadow:0 0 0 0 rgba(13,148,136,.7),0 6px 16px rgba(0,0,0,.4)}100%{box-shadow:0 0 0 18px rgba(13,148,136,0),0 6px 16px rgba(0,0,0,.4)}}
  #splitHandle.sb-hint>div{animation:sbRing 1.6s ease-out infinite}

  /* Scroll reveal: cards and section headings rise in once */
  body .sb-reveal{opacity:0;transform:translateY(20px);
    transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1) !important}
  body .sb-reveal.sb-in{opacity:1;transform:none}`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css-3';
  st.textContent = css;
  document.head.appendChild(st);

  function reveal() {
    var sel = ['#paradox article.hc-card', '#hydrology-section .grid.mb-8>.hc-card',
               '#proposal-section .hc-card', '#ethics-section .hc-card'];
    var items = [];
    sel.forEach(function (s) { document.querySelectorAll(s).forEach(function (el) { items.push(el); }); });
    document.querySelectorAll('section h2.font-display').forEach(function (h) {
      var box = h.closest('div'); if (box && items.indexOf(box) < 0) items.push(box);
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target; io.unobserve(el);
        el.classList.add('sb-in');
        setTimeout(function () { el.classList.remove('sb-reveal', 'sb-in'); el.style.transitionDelay = ''; }, 1500);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sibs, 5) * 70 + 'ms';
      el.classList.add('sb-reveal');
      io.observe(el);
    });
  }

  function handleHint() {
    var h = document.getElementById('splitHandle'), sec = document.getElementById('studio-section');
    if (!h || !sec) return;
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { h.classList.add('sb-hint'); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(sec);
    ['pointerdown', 'keydown'].forEach(function (ev) {
      h.addEventListener(ev, function () { h.classList.remove('sb-hint'); }, { once: true });
    });
  }

  function init() { reveal(); handleHint(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===================== Atmosphere pass 4 ===================== */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Seamless wave: period 600px, both ends meet at the same height and slope */
  var wave = "<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='60' viewBox='0 0 1200 60' preserveAspectRatio='none'>" +
             "<path fill='#0B1F2A' d='M0 0V30C150 58 450 2 600 30C750 58 1050 2 1200 30V0Z'/></svg>";
  var waveUrl = 'url("data:image/svg+xml,' + encodeURIComponent(wave) + '")';

  var css = `
  /* Living blueprint grid in the hero */
  @keyframes sbGrid{from{background-position:0 0,0 0,0 0,0 0}to{background-position:0 0,0 0,36px 36px,36px 36px}}
  #hero.hero-grid-bg{animation:sbGrid 50s linear infinite}

  /* Cursor spotlight */
  #hero::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:var(--mo,0);transition:opacity .4s;
    background:radial-gradient(460px circle at var(--mx,70%) var(--my,30%),rgba(94,234,212,.17),transparent 62%)}

  /* Water surface between hero and content */
  .sb-wave{position:relative;height:60px;margin-top:-1px;overflow:hidden;line-height:0;pointer-events:none}
  .sb-wave i{position:absolute;left:0;right:0;bottom:0;height:60px;background-image:${waveUrl};background-repeat:repeat-x;
    background-size:1200px 60px;animation:sbWave var(--t) linear infinite;opacity:var(--o)}
  @keyframes sbWave{to{background-position-x:-1200px}}
  .sb-wave i:nth-child(1){--t:30s;--o:.25;transform:translateY(-8px) scaleY(1.1);animation-direction:reverse}
  .sb-wave i:nth-child(2){--t:20s;--o:.5;transform:translateY(-3px);animation-delay:-7s}
  .sb-wave i:nth-child(3){--t:13s;--o:1;animation-delay:-3s}
  body.high-contrast .sb-wave{display:none}

  /* Contours drift with scroll */
  body #gis-section,body #hydrology-section{background-position:0 calc(var(--sy,0) * -.12px)}

  /* Tilt and glare on cards */
  .sb-tilt{position:relative;will-change:transform}
  .sb-tilt::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s;
    background:radial-gradient(240px circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.5),transparent 62%);mix-blend-mode:soft-light}
  .sb-tilt-light::after{background:radial-gradient(280px circle at var(--gx,50%) var(--gy,0%),rgba(13,148,136,.14),transparent 62%);mix-blend-mode:normal}
  .sb-tilt:hover::after{opacity:1}

  /* Water ripple on button and link clicks */
  .sb-ripple{position:fixed;z-index:70;pointer-events:none;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;
    border:2px solid rgba(13,148,136,.8);animation:sbRipple .8s ease-out forwards}
  .sb-ripple.b{animation-delay:.12s;border-color:rgba(2,132,199,.7);opacity:0}
  @keyframes sbRipple{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(7);border-width:1px}}
  body.high-contrast .sb-ripple{display:none}`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css-4';
  st.textContent = css;
  document.head.appendChild(st);

  function waves() {
    var hero = document.getElementById('hero'); if (!hero) return;
    var w = document.createElement('div');
    w.className = 'sb-wave'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<i></i><i></i><i></i>';
    hero.parentNode.insertBefore(w, hero.nextSibling);
  }

  function scrollVar() {
    var t = false, root = document.documentElement;
    window.addEventListener('scroll', function () {
      if (t) return; t = true;
      requestAnimationFrame(function () { root.style.setProperty('--sy', window.scrollY); t = false; });
    }, { passive: true });
  }

  function heroPointer() {
    var hero = document.getElementById('hero'); if (!hero || !fine) return;
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
      hero.style.setProperty('--mo', 1);
      window.__sbPtr = { x: e.clientX, y: e.clientY };
    });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--mo', 0); window.__sbPtr = null; });
  }

  function tilt() {
    if (!fine) return;
    var groups = [['#paradox article.hc-card', true], ['#hero .grid>div', false]];
    groups.forEach(function (g) {
      document.querySelectorAll(g[0]).forEach(function (el) {
        el.classList.add('sb-tilt'); if (g[1]) el.classList.add('sb-tilt-light');
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 8) + 'deg) rotateY(' + ((px - 0.5) * 10) + 'deg) translateY(-4px)';
          el.style.setProperty('--gx', (px * 100) + '%'); el.style.setProperty('--gy', (py * 100) + '%');
        });
        el.addEventListener('pointerleave', function () { el.style.transform = ''; });
      });
    });
  }

  function ripples() {
    document.addEventListener('pointerdown', function (e) {
      if (!e.target.closest || !e.target.closest('button,a[href]')) return;
      ['', 'b'].forEach(function (c) {
        var r = document.createElement('span');
        r.className = 'sb-ripple ' + c; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
        document.body.appendChild(r);
        setTimeout(function () { r.remove(); }, 1100);
      });
    }, { passive: true });
  }

  function init() { waves(); scrollVar(); heroPointer(); tilt(); ripples(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ===================== Pass 5: tuned to the real page markup ===================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Print: hide every decorative layer and show everything */
  var pr = document.createElement('style');
  pr.textContent = '@media print{.sb-wave,.sb-progress,.sb-top,.sb-ripple,.sb-rain,.sb-pulse{display:none !important}' +
                   'body .sb-reveal{opacity:1 !important;transform:none !important}}';
  document.head.appendChild(pr);
  if (reduce) return;

  /* Capture the Leaflet map when the app creates it (this runs before the page's load handler) */
  if (window.L && L.Map && L.Map.addInitHook) L.Map.addInitHook(function () { window.__sbMap = this; });

  var css = `
  /* AI "thinking" scan line, then answers arrive line by line */
  #qaResponseBox,#proposalContent{position:relative;overflow:hidden}
  @keyframes sbScan{0%{top:0;opacity:0}15%{opacity:1}85%{opacity:1}100%{top:calc(100% - 2px);opacity:0}}
  .sb-thinking::after{content:"";position:absolute;left:0;right:0;top:0;height:2px;pointer-events:none;
    background:linear-gradient(90deg,transparent,#5EEAD4,#0284C7,transparent);
    box-shadow:0 0 14px 2px rgba(94,234,212,.6);animation:sbScan 1.3s ease-in-out infinite}
  #proposalContent.sb-thinking>*{opacity:.4;transition:opacity .3s}
  @keyframes sbLineIn{from{opacity:0;transform:translateY(8px);filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
  .sb-line{animation:sbLineIn .55s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:calc(var(--i,0) * 45ms)}

  /* "Why a sponge ground?" tabs: Before slides in from the left, After from the right */
  @keyframes sbSlideL{from{opacity:0;transform:translateX(-18px)}to{opacity:1;transform:none}}
  @keyframes sbSlideR{from{opacity:0;transform:translateX(18px)}to{opacity:1;transform:none}}
  #pillarDetailBox>div:nth-child(1){animation:sbSlideL .5s cubic-bezier(.2,.7,.2,1) backwards}
  #pillarDetailBox>div:nth-child(2){animation:sbSlideR .5s cubic-bezier(.2,.7,.2,1) .08s backwards}

  /* Pulsing rings on GMDA flood hotspots */
  .sb-pulse{background:none;border:0}
  .sb-pulse i{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;
    border:2px solid var(--c,#EA580C);opacity:0;animation:sbMapPulse 2.4s ease-out infinite}
  .sb-pulse i:nth-child(2){animation-delay:1.2s}
  @keyframes sbMapPulse{0%{transform:scale(.25);opacity:.9}100%{transform:scale(1.5);opacity:0}}`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css-5';
  st.textContent = css;
  document.head.appendChild(st);

  function stagger(el) {
    Array.prototype.forEach.call(el.children, function (c, i) {
      c.classList.add('sb-line'); c.style.setProperty('--i', Math.min(i, 24));
    });
  }
  function aiPanels() {
    var qa = document.getElementById('qaAnswerText'), box = document.getElementById('qaResponseBox'),
        send = document.getElementById('btnQaSend'),
        prop = document.getElementById('proposalContent'), gen = document.getElementById('btnGenerateProposal');
    function busy(btn, el) {
      if (!btn || !el) return;
      new MutationObserver(function () { el.classList.toggle('sb-thinking', btn.disabled); })
        .observe(btn, { attributes: true, attributeFilter: ['disabled'] });
    }
    busy(send, box); busy(gen, prop);
    if (qa) new MutationObserver(function () {
      qa.classList.remove('sb-line'); void qa.offsetWidth; qa.classList.add('sb-line');
    }).observe(qa, { childList: true, characterData: true });
    if (prop) new MutationObserver(function () { stagger(prop); }).observe(prop, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aiPanels);
  else aiPanels();

  /* After the app builds the map, add rings under each hotspot marker */
  window.addEventListener('load', function () {
    var map = window.__sbMap; if (!map || !window.L) return;
    var layer = L.layerGroup();
    map.eachLayer(function (l) {
      if (!(l instanceof L.CircleMarker) || !l.options) return;
      var c = l.options.fillColor; if (c !== '#EA580C' && c !== '#F59E0B') return;
      var ring = '<i style="--c:' + c + '"></i><i style="--c:' + c + '"></i>';
      L.marker(l.getLatLng(), {
        icon: L.divIcon({ className: 'sb-pulse', html: ring, iconSize: [34, 34], iconAnchor: [17, 17] }),
        interactive: false, keyboard: false, zIndexOffset: -1000
      }).addTo(layer);
    });
    layer.addTo(map);
    var chk = document.getElementById('chkHotspots');
    if (chk) chk.addEventListener('change', function () { if (chk.checked) layer.addTo(map); else map.removeLayer(layer); });
  });
})();

/* ===================== Pass 6: disclosures section + aquifer footer ===================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = `
  /* ---- Aquifer band between the disclosures and the footer ---- */
  .sb-strata{position:relative;height:230px;overflow:hidden;background:#0B1F2A}
  .sb-strata canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .sb-strata-cap{position:absolute;z-index:2;top:1.7rem;left:max(1rem,calc((100% - 80rem)/2 + 2rem));
    max-width:min(24rem,calc(100% - 2rem));display:flex;flex-direction:column;gap:.3rem;color:#fff;text-shadow:0 1px 12px rgba(11,31,42,.85)}
  .sb-strata-cap strong{font-family:'Plus Jakarta Sans',Inter,sans-serif;font-weight:800;font-size:1.05rem;letter-spacing:-.01em}
  .sb-strata-cap span{font-size:.78rem;line-height:1.5;color:#b4d1cf}
  @media (max-width:640px){.sb-strata{height:200px}}
  body.high-contrast .sb-strata{display:none}
  @media print{.sb-strata{display:none !important}}

  /* ---- Motion-only effects ---- */
  @media (prefers-reduced-motion:no-preference){
    @property --sb-a{syntax:'<angle>';initial-value:0deg;inherits:false}
    @keyframes sbSpin{to{--sb-a:360deg}}
    @keyframes sbSweep{from{transform:translateX(-130%)}to{transform:translateX(130%)}}
    @keyframes sbBadge{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,currentColor 38%,transparent)}
                       60%{box-shadow:0 0 0 9px color-mix(in srgb,currentColor 0%,transparent)}}
    @keyframes sbAurora{from{background-position:0% 0%,100% 100%}to{background-position:12% 18%,88% 82%}}
    @keyframes sbBrand{from{background-position:0% 50%}to{background-position:100% 50%}}

    /* soft drifting light behind the cards */
    #ethics-section.sb-ticks{
      background-image:radial-gradient(620px circle at 15% 22%,rgba(13,148,136,.10),transparent 60%),
                       radial-gradient(540px circle at 85% 74%,rgba(2,132,199,.10),transparent 60%);
      background-size:140% 140%;animation:sbAurora 16s ease-in-out infinite alternate}

    /* rotating light along each card's edge */
    #ethics-section.sb-ticks .hc-card{position:relative;overflow:hidden}
    #ethics-section.sb-ticks .hc-card::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1.5px;pointer-events:none;
      background:conic-gradient(from var(--sb-a),transparent 0 68%,#5EEAD4 84%,#0284C7 94%,transparent);
      -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
      mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);
      opacity:.5;transition:opacity .3s;animation:sbSpin 5s linear infinite}
    #ethics-section.sb-ticks .hc-card:hover::before{opacity:1}

    /* one verification sweep when a card scrolls into view */
    #ethics-section.sb-ticks .hc-card::after{content:"";position:absolute;inset:0;pointer-events:none;transform:translateX(-130%);
      background:linear-gradient(100deg,transparent 35%,rgba(94,234,212,.22) 50%,transparent 65%)}
    #ethics-section.sb-ticks .hc-card.sb-checked::after{animation:sbSweep 1.1s ease-out calc(var(--ci,0) * 140ms) 1 forwards}

    /* badges breathe */
    #ethics-section.sb-ticks .hc-card>div:first-child{animation:sbBadge 3.4s ease-out infinite}

    /* disclosure bullets become check marks that draw in one by one */
    #ethics-section.sb-ticks .hc-card ul{list-style:none;padding-left:0}
    #ethics-section.sb-ticks .hc-card li{position:relative;padding-left:1.45rem}
    #ethics-section.sb-ticks .hc-card li::before{content:"";position:absolute;left:.2rem;top:.18rem;width:.36rem;height:.68rem;
      border:solid #0D9488;border-width:0 2px 2px 0;transform:rotate(45deg) scale(0);
      transition:transform .5s cubic-bezier(.3,1.6,.5,1);transition-delay:calc(var(--ci,0) * 140ms + var(--i,0) * 160ms + .35s)}
    #ethics-section.sb-ticks .hc-card.sb-checked li::before{transform:rotate(45deg) scale(1)}
    body.high-contrast #ethics-section .hc-card::before,body.high-contrast #ethics-section .hc-card::after{display:none}
    body.high-contrast #ethics-section li::before{border-color:#FACC15}

    /* brand name catches the light */
    body footer .font-display{background:linear-gradient(90deg,#fff 0%,#5EEAD4 50%,#fff 100%);background-size:200% 100%;
      -webkit-background-clip:text;background-clip:text;color:transparent;animation:sbBrand 6s ease-in-out infinite alternate}
    body.high-contrast footer .font-display{background:none;color:#fff;animation:none}
  }`;
  var st = document.createElement('style');
  st.id = 'sb-enhance-css-6';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- Disclosure cards ---------- */
  function ethics() {
    var sec = document.getElementById('ethics-section'); if (!sec) return;
    if (!reduce) sec.classList.add('sb-ticks');
    var cards = sec.querySelectorAll('.hc-card');
    cards.forEach(function (c, ci) {
      c.style.setProperty('--ci', ci);
      c.querySelectorAll('li').forEach(function (li, i) { li.style.setProperty('--i', i); });
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sb-checked'); io.unobserve(e.target); } });
    }, { threshold: 0.3 });
    cards.forEach(function (c) { io.observe(c); });
  }

  /* ---------- Aquifer band: permeable pavers, infiltrating drops, rising water table ---------- */
  function aquifer() {
    var sec = document.getElementById('ethics-section'); if (!sec) return;
    var band = document.createElement('div');
    band.className = 'sb-strata';
    band.innerHTML = '<canvas aria-hidden="true"></canvas><div class="sb-strata-cap"><strong>Gurugram pumps 195% of what it recharges.</strong>' +
                     '<span>Every pit, paver and swale moves the water table back up.</span></div>';
    sec.parentNode.insertBefore(band, sec.nextSibling);

    var c = band.querySelector('canvas'), x = c.getContext('2d');
    var W, H, peb = [], drops = [], bub = [], rip = [], cur = 0.8, on = true, started = false;
    function hi() { return window.innerWidth < 640 ? 0.6 : 0.5; }
    function size() {
      var r = band.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      peb = [];
      for (var i = 0; i < Math.round(W / 6); i++) peb.push({ x: Math.random() * W, y: 12 + Math.random() * (H - 12), r: 0.7 + Math.random() * 1.6, a: 0.05 + Math.random() * 0.14 });
    }
    function prog() {                       // 0 when the band first peeks in, 1 at the very end of the page
      var top = band.getBoundingClientRect().top + window.scrollY, docH = document.documentElement.scrollHeight;
      return Math.max(0, Math.min(1, (window.scrollY + window.innerHeight - top) / Math.max(1, docH - top)));
    }
    function surf(i, t) { return cur * H + Math.sin(i * 0.018 + t * 0.0016) * 3 + Math.sin(i * 0.007 - t * 0.001) * 4; }

    function frame(t) {
      if (!on && started) return;
      started = true;
      var animate = !reduce;
      cur += ((reduce ? hi() + 0.06 : 0.8 - (0.8 - hi()) * prog()) - cur) * (reduce ? 1 : 0.06);
      var wy = cur * H, i, k;
      x.clearRect(0, 0, W, H);
      var g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#17313b'); g.addColorStop(0.4, '#143039'); g.addColorStop(1, '#0B1F2A');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (i = 0; i < peb.length; i++) { x.fillStyle = 'rgba(165,190,190,' + peb[i].a + ')'; x.beginPath(); x.arc(peb[i].x, peb[i].y, peb[i].r, 0, 6.283); x.fill(); }
      x.strokeStyle = 'rgba(94,234,212,.07)'; x.lineWidth = 1;
      [0.22, 0.38].forEach(function (f, n) {
        x.beginPath();
        for (var j = 0; j <= W; j += 8) { var y = H * f + Math.sin(j * 0.012 + n * 2) * 6; if (j) x.lineTo(j, y); else x.moveTo(j, y); }
        x.stroke();
      });
      x.fillStyle = '#d5dedb'; for (i = 0; i < W; i += 26) x.fillRect(i, 0, 23, 9);              // permeable pavers
      x.fillStyle = 'rgba(13,148,136,.95)'; for (i = 0; i < W; i += 26) x.fillRect(i + 23, 0, 3, 9); // joints water slips through

      if (animate && Math.random() < 0.07 && drops.length < 14) drops.push({ x: Math.floor(Math.random() * Math.ceil(W / 26)) * 26 + 24.5, y: 9, v: 1.4 + Math.random() * 1.4 });
      x.strokeStyle = 'rgba(94,234,212,.75)'; x.lineWidth = 1.4; x.lineCap = 'round';
      for (i = drops.length - 1; i >= 0; i--) {
        var d = drops[i]; d.y += d.v;
        x.beginPath(); x.moveTo(d.x, d.y - 11); x.lineTo(d.x, d.y); x.stroke();
        if (d.y >= surf(d.x, t)) { rip.push({ x: d.x, r: 1, a: 0.7 }); drops.splice(i, 1); }
      }

      x.beginPath(); x.moveTo(0, H);
      for (i = 0; i <= W; i += 6) x.lineTo(i, surf(i, t));
      x.lineTo(W, H); x.closePath();
      var wg = x.createLinearGradient(0, wy - 10, 0, H);
      wg.addColorStop(0, 'rgba(45,212,191,.55)'); wg.addColorStop(0.5, 'rgba(2,132,199,.42)'); wg.addColorStop(1, 'rgba(11,31,42,.92)');
      x.fillStyle = wg; x.fill();
      x.save(); x.clip();
      for (k = 0; k < 3; k++) {                                                                   // light shafts
        var sx = ((t * 0.02 + k * W / 3) % (W + 240)) - 120, sg = x.createLinearGradient(sx, 0, sx + 80, 0);
        sg.addColorStop(0, 'rgba(153,246,228,0)'); sg.addColorStop(0.5, 'rgba(153,246,228,.10)'); sg.addColorStop(1, 'rgba(153,246,228,0)');
        x.fillStyle = sg; x.beginPath(); x.moveTo(sx, wy - 10); x.lineTo(sx + 80, wy - 10); x.lineTo(sx + 160, H); x.lineTo(sx + 80, H); x.closePath(); x.fill();
      }
      x.restore();

      if (animate && Math.random() < 0.06 && bub.length < 24) bub.push({ x: Math.random() * W, y: H + 4, r: 1 + Math.random() * 2.6, v: 0.35 + Math.random() * 0.6, p: Math.random() * 6.28 });
      for (i = bub.length - 1; i >= 0; i--) {
        var b = bub[i]; b.y -= b.v; b.x += Math.sin(b.y * 0.05 + b.p) * 0.3;
        var sy = surf(b.x, t);
        if (b.y < sy + 4) { rip.push({ x: b.x, r: 1, a: 0.4 }); bub.splice(i, 1); continue; }
        x.strokeStyle = 'rgba(204,251,241,.55)'; x.lineWidth = 1; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 6.283); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, 6.283); x.fill();
      }

      x.strokeStyle = 'rgba(153,246,228,.8)'; x.lineWidth = 1.6; x.beginPath();                    // surface line
      for (i = 0; i <= W; i += 6) { if (i) x.lineTo(i, surf(i, t)); else x.moveTo(i, surf(i, t)); }
      x.stroke();
      for (i = rip.length - 1; i >= 0; i--) {
        var r = rip[i]; r.r += 0.8; r.a -= 0.02;
        if (r.a <= 0) { rip.splice(i, 1); continue; }
        x.strokeStyle = 'rgba(153,246,228,' + r.a + ')'; x.lineWidth = 1;
        x.beginPath(); x.ellipse(r.x, surf(r.x, t) + 1, r.r * 2.4, r.r * 0.6, 0, 0, 6.283); x.stroke();
      }
      if (animate) requestAnimationFrame(frame);
    }

    size();
    window.addEventListener('resize', function () { size(); if (reduce) frame(0); });
    if (reduce) { frame(0); return; }
    new IntersectionObserver(function (es) {
      var vis = es[0].isIntersecting;
      if (vis && !on) { on = true; requestAnimationFrame(frame); } else if (!vis) on = false;
    }).observe(band);
    requestAnimationFrame(frame);
  }

  function init() { ethics(); aquifer(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
