/**
 * SpongeBlock — Zero-Image Transparent Inline SVG Logo & Favicon
 * Add directly to your GitHub repo as: spongeblock-logo.js
 * Link in index.html before </body>: <script src="spongeblock-logo.js"></script>
 */
(function () {
  const ICON_SVG = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 130" class="sb-svg-icon" aria-hidden="true">
      <!-- Top Isometric Surface (Green City Block) -->
      <polygon points="60,8 110,36 60,64 10,36" fill="#d7eadf" stroke="#1b2f35" stroke-width="2" stroke-linejoin="round"/>
      <!-- Park & Permeable Grid -->
      <polygon points="60,16 92,34 60,52 28,34" fill="#6ea388" opacity="0.45"/>
      <polygon points="60,26 76,35 60,44 44,35" fill="#1b8a5a"/>
      <!-- Mini Isometric Buildings -->
      <polygon points="32,26 42,20 50,25 40,31" fill="#ffffff" stroke="#1b2f35" stroke-width="1.4"/>
      <polygon points="32,26 40,31 40,40 32,35" fill="#c7ddd1" stroke="#1b2f35" stroke-width="1.4"/>
      <polygon points="40,31 50,25 50,34 40,40" fill="#8cb69f" stroke="#1b2f35" stroke-width="1.4"/>

      <polygon points="74,20 84,14 92,19 82,25" fill="#ffffff" stroke="#1b2f35" stroke-width="1.4"/>
      <polygon points="74,20 82,25 82,40 74,35" fill="#c7ddd1" stroke="#1b2f35" stroke-width="1.4"/>
      <polygon points="82,25 92,19 92,34 82,40" fill="#7aa690" stroke="#1b2f35" stroke-width="1.4"/>

      <!-- Middle Porous Sponge / Soil Filtration Layer (Left & Right Faces) -->
      <polygon points="10,36 60,64 60,92 10,64" fill="#9fc2b0" stroke="#1b2f35" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="60,64 110,36 110,64 60,92" fill="#7aa690" stroke="#1b2f35" stroke-width="2" stroke-linejoin="round"/>

      <!-- Sponge Pores (Left Face) -->
      <circle cx="22" cy="52" r="3.2" fill="#233b42"/>
      <circle cx="34" cy="59" r="3.6" fill="#233b42"/>
      <circle cx="46" cy="66" r="3.2" fill="#233b42"/>
      <circle cx="28" cy="65" r="2.8" fill="#1b8a5a"/>
      <circle cx="40" cy="72" r="3.4" fill="#233b42"/>
      <circle cx="52" cy="79" r="2.8" fill="#1b8a5a"/>

      <!-- Sponge Pores (Right Face) -->
      <circle cx="72" cy="79" r="3.2" fill="#233b42"/>
      <circle cx="84" cy="72" r="3.6" fill="#233b42"/>
      <circle cx="96" cy="65" r="3.2" fill="#233b42"/>
      <circle cx="78" cy="66" r="2.8" fill="#1b8a5a"/>
      <circle cx="90" cy="59" r="3.4" fill="#233b42"/>
      <circle cx="102" cy="52" r="2.8" fill="#233b42"/>

      <!-- Bottom Deep Aquifer Layer (Aqua Waves) -->
      <polygon points="10,64 60,92 60,122 10,94" fill="#256f7a" stroke="#1b2f35" stroke-width="2" stroke-linejoin="round"/>
      <polygon points="60,92 110,64 110,94 60,122" fill="#1b545e" stroke="#1b2f35" stroke-width="2" stroke-linejoin="round"/>

      <!-- Glowing Cyan Water Waves -->
      <path d="M10,74 Q35,88 60,102 Q85,88 110,74 L110,83 Q85,97 60,111 Q35,97 10,83 Z" fill="#34c5d0"/>
      <path d="M10,87 Q35,101 60,115 Q85,101 110,87 L110,92 Q85,106 60,120 Q35,106 10,92 Z" fill="#63e2eb" opacity="0.8"/>
    </svg>
  `.trim();

  function injectSpongeBlockLogo() {
    // 1. Set transparent SVG as browser tab favicon
    const faviconUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON_SVG);
    let favicon = document.querySelector("link[rel~='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.href = faviconUri;

    // 2. Inject scoped styles
    if (!document.getElementById('sb-svg-logo-styles')) {
      const style = document.createElement('style');
      style.id = 'sb-svg-logo-styles';
      style.textContent = `
        .sb-brand-link {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          line-height: 1;
          user-select: none;
          cursor: pointer;
        }
        .sb-svg-icon {
          height: 40px;
          width: auto;
          display: block;
          flex-shrink: 0;
          transition: transform 0.2s ease;
        }
        .sb-brand-link:hover .sb-svg-icon {
          transform: translateY(-1px) scale(1.04);
        }
        .sb-brand-text {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .sb-brand-name {
          font-size: 1.25rem;
          font-weight: 800;
          letter-spacing: -0.025em;
          color: #eef6f7;
        }
        .sb-brand-name span {
          color: #34c5d0;
        }
        .sb-brand-tag {
          font-size: 0.62rem;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: #8cb69f;
        }
        .sb-fallback-header {
          display: flex;
          align-items: center;
          padding: 12px 24px;
          background: #17282d;
          border-bottom: 1px solid rgba(127, 176, 147, 0.22);
        }
      `;
      document.head.appendChild(style);
    }

    // 3. Build transparent inline logo markup
    const brandLink = document.createElement('a');
    brandLink.href = '#';
    brandLink.className = 'sb-brand-link';
    brandLink.setAttribute('aria-label', 'SpongeBlock — Built to Absorb');
    brandLink.innerHTML = `
      ${ICON_SVG}
      <div class="sb-brand-text">
        <div class="sb-brand-name">Sponge<span>Block</span></div>
        <div class="sb-brand-tag">Built to Absorb</div>
      </div>
    `;

    // 4. Attach into existing navbar/header, or prepend a clean header bar
    const existingHeader = document.querySelector('header, nav, .navbar, .header');
    if (existingHeader) {
      existingHeader.prepend(brandLink);
    } else {
      const bar = document.createElement('header');
      bar.className = 'sb-fallback-header';
      bar.appendChild(brandLink);
      document.body.prepend(bar);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectSpongeBlockLogo);
  } else {
    injectSpongeBlockLogo();
  }
})();
