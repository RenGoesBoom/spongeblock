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
      if (drops.length < W / 14 && Math.random() < 0.7) {
        drops.push({ x: Math.random() * W, y: -10, v: 5 + Math.random() * 4, l: 8 + Math.random() * 10 });
      }
      x.lineWidth = 1.2; x.strokeStyle = 'rgba(165,243,252,.28)';
      x.beginPath();
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i]; d.y += d.v;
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
