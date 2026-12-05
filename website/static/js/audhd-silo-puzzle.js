/**
 * Project Atlas — Interactive Tiered Silo Puzzle (AuDHD Metaphor Widget)
 * Mounts inside <section id="audhd-silo-puzzle" class="silo-puzzle-embed">
 * Zero external dependencies; inherits Scorebook & Riven Slate theme tokens.
 */
(function () {
  "use strict";

  const MOUNT_ID = "audhd-silo-puzzle";
  const STYLE_ID = "audhd-silo-puzzle-styles";
  const PANEL_W = 116;

  const STATES = [
    {
      key: "gold",
      name: "Gold (Autism)",
      shortLabel: "Gold",
      swatchClass: "audhd-swatch-gold",
      capFill: "url(#audhd-cap-gold)",
      general: "Autism-leaning traits or strategies lead this tier."
    },
    {
      key: "orange",
      name: "Orange (ADHD)",
      shortLabel: "Orange",
      swatchClass: "audhd-swatch-orange",
      capFill: "url(#audhd-cap-orange)",
      general: "ADHD-leaning traits or strategies lead this tier."
    },
    {
      key: "mixed",
      name: "Mixed (Blended)",
      shortLabel: "Mixed",
      swatchClass: "audhd-swatch-mixed",
      capFill: "url(#audhd-cap-mixed)",
      general: "Both traits blend into a modified third state."
    },
    {
      key: "striped",
      name: "Alternating Stripes (Tug-of-War)",
      shortLabel: "Striped",
      swatchClass: "audhd-swatch-striped",
      capFill: "url(#audhd-cap-striped)",
      general: "Active push-and-pull between competing needs."
    }
  ];

  const TIERS = [
    {
      id: "social",
      label: "Social",
      notes: [
        "Guarded self-monitoring holding back impulsive oversharing.",
        "Fast, associative energy and urge to jump in unfiltered.",
        "Easy back-and-forth rapport around shared deep interests.",
        "ADHD urge to connect colliding with rapid social battery drain."
      ]
    },
    {
      id: "focus",
      label: "Focus",
      notes: [
        "Deep, single-channel monotropic focus that hates abrupt interruption.",
        "Scattered, novelty-driven attention jumping between open tabs.",
        "Effortless hyperfocus where pattern-seeking and curiosity align.",
        "Trying to lock in while racing thoughts keep pulling attention away."
      ]
    },
    {
      id: "routine",
      label: "Routine",
      notes: [
        "Calm, predictable sequence that keeps the nervous system steady.",
        "Novelty, gamification, and variety to spark momentum.",
        "Flexible anchor habits with room to vary the details.",
        "Routine paradox: craving structure while unable to ignite it."
      ]
    },
    {
      id: "systems",
      label: "Systems",
      notes: [
        "Structured, thorough documentation built to feel \"right.\"",
        "Quick messy brain-dumps to clear mental clutter fast.",
        "Lightweight checklists built during high-focus bursts.",
        "Journaling trap: a light brain-dump mutates into an exhausting chore."
      ]
    },
    {
      id: "sensory",
      label: "Sensory",
      notes: [
        "Low-friction quiet, ANC headphones, predictable light and sound.",
        "Seeking background stimulation to keep attention awake.",
        "Curated high-signal input (music, deep craft) without static.",
        "Under-stimulated in silence yet overwhelmed in noisy environments."
      ]
    },
    {
      id: "recovery",
      label: "Recovery",
      notes: [
        "Autistic burnout stabilization: load reduction and deep rest.",
        "Action-first momentum, novelty, and external scaffolding.",
        "Low-demand sensory rest paired with gentle comfort interests.",
        "Feeling wired to move while running on zero nervous-system fuel."
      ]
    }
  ];

  const PRESETS = {
    alternating: {
      tiers: [0, 1, 0, 1, 0, 1],
      activeTier: 0
    },
    baseline: {
      tiers: [0, 1, 3, 3, 0, 0],
      activeTier: 2
    },
    deepFocus: {
      tiers: [2, 2, 0, 2, 2, 0],
      activeTier: 1
    },
    burnoutShift: {
      tiers: [0, 3, 3, 3, 0, 3],
      activeTier: 5
    }
  };

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .silo-puzzle-embed {
        margin: 2.1rem 0;
        background: var(--bg-card, #FAF8F3);
        color: var(--text-main, #292621);
        border: 1px solid var(--border-color, #DCD4C4);
        border-radius: var(--radius-lg, 6px);
        box-shadow: var(--shadow-card, 0 1px 2px rgba(24, 22, 19, 0.05));
        padding: 1.1rem 1.15rem;
        font-family: var(--font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      }

      .audhd-widget-header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 0.65rem 1rem;
        padding-bottom: 0.75rem;
        margin-bottom: 0.9rem;
        border-bottom: 1px solid var(--border-color, #DCD4C4);
      }

      .audhd-widget-title {
        font-family: var(--font-serif, Georgia, serif);
        font-size: 1.08rem;
        font-weight: 600;
        line-height: 1.25;
        color: var(--text-bright, #181613);
        margin: 0;
      }

      .audhd-widget-sub {
        font-size: 0.8rem;
        line-height: 1.4;
        color: var(--text-muted, #4E4940);
        margin: 0.2rem 0 0;
      }

      .audhd-legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem 0.85rem;
        font-size: 0.76rem;
        color: var(--text-muted, #4E4940);
      }

      .audhd-legend-item {
        display: inline-flex;
        align-items: center;
        gap: 0.38rem;
        white-space: nowrap;
      }

      .audhd-swatch {
        width: 13px;
        height: 13px;
        border-radius: 3px;
        display: inline-block;
        flex-shrink: 0;
        border: 1px solid rgba(24, 18, 11, 0.28);
      }

      .audhd-swatch-sm {
        width: 11px;
        height: 11px;
      }

      .audhd-swatch-gold {
        background: linear-gradient(135deg, #FEF08A 0%, #EAB308 56%, #9A6B05 100%);
      }

      .audhd-swatch-orange {
        background: linear-gradient(135deg, #FB923C 0%, #D9480F 56%, #7C2D12 100%);
      }

      .audhd-swatch-mixed {
        background: radial-gradient(circle at 28% 28%, #FEF08A 0%, #F59E0B 48%, #D9480F 92%);
      }

      .audhd-swatch-striped {
        background: repeating-linear-gradient(
          -58deg,
          #FACC15 0px,
          #FACC15 4px,
          #D9480F 4px,
          #D9480F 8px
        );
      }

      .audhd-stage {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 2.3fr);
        gap: 0.85rem;
        align-items: end;
      }

      .audhd-col {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 0;
      }

      .audhd-col-interactive {
        background: var(--bg-dark, #F5F1E8);
        border: 1px solid var(--border-color, #DCD4C4);
        border-radius: var(--radius-md, 4px);
        padding: 0.65rem 0.65rem 0.55rem;
        width: 100%;
      }

      .audhd-col-caption {
        text-align: center;
        margin-top: 0.45rem;
      }

      .audhd-col-name {
        font-size: 0.8rem;
        font-weight: 600;
        color: var(--text-bright, #181613);
        line-height: 1.3;
      }

      .audhd-col-note {
        font-size: 0.75rem;
        color: var(--text-muted, #4E4940);
        line-height: 1.3;
      }

      .audhd-silo-stack {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 100%;
      }

      .audhd-spindle-row,
      .audhd-pedestal-row {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        gap: 0.35rem;
      }

      .audhd-tier-row {
        position: relative;
        height: 36px;
        margin-top: -8px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        gap: 0.35rem;
      }

      .audhd-tier-row-first {
        margin-top: 0;
      }

      .audhd-static-tier {
        position: relative;
        height: 36px;
        margin-top: -8px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .audhd-static-tier-first {
        margin-top: 0;
      }

      .audhd-tier-label {
        font-size: 0.76rem;
        color: var(--text-muted, #4E4940);
        text-align: right;
        width: 56px;
        flex-shrink: 0;
        user-select: none;
        transition: color 0.15s ease;
      }

      .audhd-tier-row-active .audhd-tier-label {
        color: var(--text-bright, #181613);
        font-weight: 600;
      }

      .audhd-tier-drum {
        position: relative;
        width: 116px;
        height: 36px;
        padding: 0;
        margin: 0;
        border: 0;
        background: transparent;
        cursor: grab;
        touch-action: pan-y;
        user-select: none;
        -webkit-user-select: none;
        flex-shrink: 0;
        transition: transform 0.16s ease;
      }

      .audhd-tier-drum:active {
        cursor: grabbing;
      }

      .audhd-tier-drum:hover {
        transform: scale(1.03);
      }

      .audhd-tier-drum:focus-visible {
        outline: 2px solid var(--accent-indigo, #A63A0E);
        outline-offset: 2px;
        border-radius: 6px;
      }

      .audhd-tier-drum svg,
      .audhd-static-tier svg {
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
        pointer-events: none;
      }

      .audhd-static-drum-box {
        width: 112px;
        height: 36px;
      }

      .audhd-tier-strip {
        transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        will-change: transform;
      }

      .audhd-tier-strip.audhd-no-anim {
        transition: none !important;
      }

      .audhd-rot-btn {
        width: 24px;
        height: 24px;
        padding: 0;
        border-radius: var(--radius-sm, 3px);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.9rem;
        line-height: 1;
        border: 1px solid var(--border-color, #DCD4C4);
        background: var(--bg-card, #FAF8F3);
        color: var(--text-muted, #4E4940);
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }

      .audhd-rot-btn:hover {
        background: var(--bg-card-hover, #EFE9DC);
        color: var(--text-bright, #181613);
        border-color: var(--text-muted, #4E4940);
      }

      .audhd-rot-btn:focus-visible {
        outline: 2px solid var(--accent-indigo, #A63A0E);
        outline-offset: 1px;
      }

      .audhd-tier-badge {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.72rem;
        color: var(--text-muted, #4E4940);
        width: 68px;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        user-select: none;
        white-space: nowrap;
      }

      .audhd-spindle-spacer-l { width: 56px; flex-shrink: 0; }
      .audhd-spindle-spacer-btn { width: 24px; flex-shrink: 0; }
      .audhd-spindle-spacer-r { width: 68px; flex-shrink: 0; }
      .audhd-spindle-center { width: 116px; flex-shrink: 0; display: flex; justify-content: center; }

      .audhd-readout {
        margin-top: 0.8rem;
        padding: 0.6rem 0.8rem;
        border-radius: var(--radius-md, 4px);
        background: var(--bg-dark, #F5F1E8);
        border: 1px solid var(--border-color, #DCD4C4);
        font-size: 0.82rem;
        line-height: 1.45;
        color: var(--text-main, #292621);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.45rem 0.9rem;
      }

      .audhd-readout-left {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        min-width: 0;
        flex: 1 1 260px;
      }

      .audhd-readout-mix {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        color: var(--text-muted, #4E4940);
        flex-shrink: 0;
      }

      .audhd-presets-bar {
        margin-top: 0.65rem;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.45rem 0.75rem;
      }

      .audhd-presets-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.4rem;
      }

      .audhd-preset-btn {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        line-height: 1.25;
        padding: 0.32rem 0.62rem;
        border-radius: var(--radius-sm, 3px);
        border: 1px solid var(--border-color, #DCD4C4);
        background: var(--bg-dark, #F5F1E8);
        color: var(--text-main, #292621);
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }

      .audhd-preset-btn:hover {
        background: var(--bg-card-hover, #EFE9DC);
        color: var(--text-bright, #181613);
      }

      .audhd-preset-btn[aria-pressed="true"] {
        background: var(--accent-indigo, #A63A0E);
        color: #FFFFFF;
        border-color: var(--accent-indigo, #A63A0E);
        font-weight: 600;
      }

      .audhd-preset-btn:focus-visible {
        outline: 2px solid var(--accent-indigo, #A63A0E);
        outline-offset: 1px;
      }

      .audhd-presets-hint {
        font-family: var(--font-mono, ui-monospace, monospace);
        font-size: 0.75rem;
        color: var(--text-muted, #4E4940);
      }

      .audhd-defs-svg {
        position: absolute;
        width: 0;
        height: 0;
        overflow: hidden;
        pointer-events: none;
      }

      @media (max-width: 720px) {
        .audhd-stage {
          grid-template-columns: 1fr 1fr;
          gap: 0.65rem;
        }
        .audhd-col-interactive-wrap {
          grid-column: 1 / -1;
        }
        .audhd-static-drum-box {
          width: 96px;
          height: 30px;
        }
        .audhd-static-tier {
          height: 30px;
          margin-top: -7px;
        }
        .audhd-static-tier-first {
          margin-top: 0;
        }
      }

      @media (max-width: 480px) {
        .silo-puzzle-embed {
          padding: 0.85rem 0.75rem;
        }
        .audhd-col-interactive {
          padding: 0.55rem 0.45rem;
        }
        .audhd-tier-row,
        .audhd-spindle-row,
        .audhd-pedestal-row {
          gap: 0.25rem;
        }
        .audhd-tier-row {
          height: 32px;
          margin-top: -7px;
        }
        .audhd-tier-row-first {
          margin-top: 0;
        }
        .audhd-tier-label,
        .audhd-spindle-spacer-l {
          width: 50px;
          font-size: 0.75rem;
        }
        .audhd-tier-drum,
        .audhd-spindle-center {
          width: 92px;
          height: 32px;
        }
        .audhd-rot-btn,
        .audhd-spindle-spacer-btn {
          width: 26px;
          height: 26px;
        }
        .audhd-tier-badge,
        .audhd-spindle-spacer-r {
          width: 18px;
          justify-content: center;
        }
        .audhd-badge-text {
          display: none;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .audhd-tier-strip,
        .audhd-tier-drum {
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function makeSharedDefsSVG() {
    return `
      <svg class="audhd-defs-svg" aria-hidden="true">
        <defs>
          <linearGradient id="audhd-tex-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A" />
            <stop offset="48%" stop-color="#EAB308" />
            <stop offset="100%" stop-color="#9A6B05" />
          </linearGradient>

          <linearGradient id="audhd-tex-orange" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FB923C" />
            <stop offset="48%" stop-color="#D9480F" />
            <stop offset="100%" stop-color="#7C2D12" />
          </linearGradient>

          <linearGradient id="audhd-tex-mixed-base" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FDE047" />
            <stop offset="36%" stop-color="#F59E0B" />
            <stop offset="68%" stop-color="#EA580C" />
            <stop offset="100%" stop-color="#C2410C" />
          </linearGradient>

          <radialGradient id="audhd-tex-mixed-glow" cx="68%" cy="32%" r="60%">
            <stop offset="0%" stop-color="#FEF08A" stop-opacity="0.72" />
            <stop offset="55%" stop-color="#F59E0B" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#C2410C" stop-opacity="0" />
          </radialGradient>

          <pattern id="audhd-tex-stripes" width="16" height="42" patternUnits="userSpaceOnUse" patternTransform="skewX(-22)">
            <rect x="0" y="0" width="8" height="42" fill="#FACC15" />
            <rect x="8" y="0" width="8" height="42" fill="#D9480F" />
            <line x1="8" y1="0" x2="8" y2="42" stroke="rgba(24,18,11,0.32)" stroke-width="0.9" />
            <line x1="0" y1="0" x2="0" y2="42" stroke="rgba(24,18,11,0.32)" stroke-width="0.9" />
          </pattern>

          <radialGradient id="audhd-cap-gold" cx="38%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#FEF9C3" />
            <stop offset="65%" stop-color="#EAB308" />
            <stop offset="100%" stop-color="#9A6B05" />
          </radialGradient>

          <radialGradient id="audhd-cap-orange" cx="38%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#FDBA74" />
            <stop offset="65%" stop-color="#D9480F" />
            <stop offset="100%" stop-color="#7C2D12" />
          </radialGradient>

          <linearGradient id="audhd-cap-mixed" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FEF08A" />
            <stop offset="48%" stop-color="#F59E0B" />
            <stop offset="100%" stop-color="#C2410C" />
          </linearGradient>

          <pattern id="audhd-cap-striped" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)">
            <rect x="0" y="0" width="6" height="12" fill="#FDE047" />
            <rect x="6" y="0" width="6" height="12" fill="#D9480F" />
          </pattern>

          <linearGradient id="audhd-cyl-shade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#18120B" stop-opacity="0.34" />
            <stop offset="16%" stop-color="#FFFBEB" stop-opacity="0.16" />
            <stop offset="28%" stop-color="#FFFFFF" stop-opacity="0.34" />
            <stop offset="44%" stop-color="#FFFFFF" stop-opacity="0.06" />
            <stop offset="70%" stop-color="#18120B" stop-opacity="0.10" />
            <stop offset="90%" stop-color="#18120B" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#18120B" stop-opacity="0.48" />
          </linearGradient>

          <linearGradient id="audhd-metal-knob" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#57534E" />
            <stop offset="35%" stop-color="#D6D3D1" />
            <stop offset="75%" stop-color="#78716C" />
            <stop offset="100%" stop-color="#44403C" />
          </linearGradient>

          <linearGradient id="audhd-pedestal-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#44403C" />
            <stop offset="28%" stop-color="#A8A29E" />
            <stop offset="68%" stop-color="#57534E" />
            <stop offset="100%" stop-color="#292524" />
          </linearGradient>

          <clipPath id="audhd-cyl-wall-clip">
            <path d="M 8,8 A 58,6.5 0 0,0 124,8 L 124,32 A 58,6.5 0 0,1 8,32 Z" />
          </clipPath>

          <clipPath id="audhd-panel-box-clip">
            <rect x="0" y="0" width="116" height="42" />
          </clipPath>

          <g id="audhd-panel-mixed" clip-path="url(#audhd-panel-box-clip)">
            <rect x="0" y="0" width="116" height="42" fill="url(#audhd-tex-mixed-base)" />
            <rect x="0" y="0" width="116" height="42" fill="url(#audhd-tex-mixed-glow)" />
            <ellipse cx="26" cy="14" rx="34" ry="12" fill="#FEF08A" opacity="0.32" />
            <ellipse cx="92" cy="28" rx="36" ry="13" fill="#9A3412" opacity="0.28" />
          </g>

          <g id="audhd-panel-stripes" clip-path="url(#audhd-panel-box-clip)">
            <rect x="0" y="0" width="116" height="42" fill="url(#audhd-tex-stripes)" />
          </g>
        </defs>
      </svg>
    `;
  }

  function makeTopSpindleSVG() {
    return `
      <svg viewBox="0 0 132 14" width="112" height="12" style="display:block;margin-bottom:-5px;position:relative;z-index:20;pointer-events:none;" aria-hidden="true">
        <rect x="61" y="4" width="10" height="10" rx="2" fill="url(#audhd-metal-knob)" />
        <ellipse cx="66" cy="4" rx="8" ry="3.2" fill="#D6D3D1" stroke="#57534E" stroke-width="0.7" />
      </svg>
    `;
  }

  function makePedestalSVG() {
    return `
      <svg viewBox="0 0 132 18" width="112" height="16" style="display:block;margin-top:-6px;position:relative;z-index:0;pointer-events:none;" aria-hidden="true">
        <path d="M 3,6 A 63,7 0 0,0 129,6 L 129,11 A 63,7 0 0,1 3,11 Z" fill="url(#audhd-pedestal-grad)" />
        <ellipse cx="66" cy="6" rx="63" ry="7" fill="#78716C" stroke="#44403C" stroke-width="0.8" />
      </svg>
    `;
  }

  function makeStaticCylinderSVG(mode, isTop) {
    const wallFill = mode === "gold" ? "url(#audhd-tex-gold)" : "url(#audhd-tex-orange)";
    const capFill = mode === "gold" ? "url(#audhd-cap-gold)" : "url(#audhd-cap-orange)";
    return `
      <svg viewBox="0 0 132 42" aria-hidden="true">
        <ellipse cx="66" cy="8" rx="58" ry="6.5" fill="${capFill}" stroke="rgba(0,0,0,0.22)" stroke-width="0.8" />
        <path d="M 8,8 A 58,6.5 0 0,0 124,8 L 124,32 A 58,6.5 0 0,1 8,32 Z" fill="${wallFill}" />
        <path d="M 8,8 A 58,6.5 0 0,0 124,8 L 124,32 A 58,6.5 0 0,1 8,32 Z" fill="url(#audhd-cyl-shade)" />
        <path d="M 8,8 A 58,6.5 0 0,0 124,8" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1" />
        <path d="M 8,32 A 58,6.5 0 0,0 124,32" fill="none" stroke="rgba(0,0,0,0.34)" stroke-width="1" />
        ${isTop ? "<ellipse cx=\"66\" cy=\"8\" rx=\"9\" ry=\"2.6\" fill=\"rgba(0,0,0,0.18)\" />" : ""}
      </svg>
    `;
  }

  function stripXForIndex(panelIdx) {
    return -(panelIdx * PANEL_W);
  }

  function makeInteractiveCylinderSVG(tierIdx, stateIdx) {
    const isTop = tierIdx === 0;
    const capFill = STATES[stateIdx].capFill;
    const tx = stripXForIndex(stateIdx);
    return `
      <svg viewBox="0 0 132 42" aria-hidden="true">
        <ellipse class="audhd-tier-cap" cx="66" cy="8" rx="58" ry="6.5" fill="${capFill}" stroke="rgba(0,0,0,0.24)" stroke-width="0.8" />
        <g clip-path="url(#audhd-cyl-wall-clip)">
          <g class="audhd-tier-strip" data-tier-strip="${tierIdx}" style="transform: translateX(${tx}px)">
            <use href="#audhd-panel-stripes" x="${8 - PANEL_W}" y="0" />
            <rect x="8" y="0" width="${PANEL_W}" height="42" fill="url(#audhd-tex-gold)" />
            <rect x="${8 + PANEL_W}" y="0" width="${PANEL_W}" height="42" fill="url(#audhd-tex-orange)" />
            <use href="#audhd-panel-mixed" x="${8 + PANEL_W * 2}" y="0" />
            <use href="#audhd-panel-stripes" x="${8 + PANEL_W * 3}" y="0" />
            <rect x="${8 + PANEL_W * 4}" y="0" width="${PANEL_W}" height="42" fill="url(#audhd-tex-gold)" />
          </g>
        </g>
        <path d="M 8,8 A 58,6.5 0 0,0 124,8 L 124,32 A 58,6.5 0 0,1 8,32 Z" fill="url(#audhd-cyl-shade)" />
        <line x1="22" y1="14" x2="22" y2="30" stroke="rgba(255,255,255,0.22)" stroke-width="1" stroke-linecap="round" />
        <line x1="110" y1="14" x2="110" y2="30" stroke="rgba(0,0,0,0.18)" stroke-width="1" stroke-linecap="round" />
        <path d="M 8,8 A 58,6.5 0 0,0 124,8" fill="none" stroke="rgba(255,255,255,0.48)" stroke-width="1" />
        <path d="M 8,32 A 58,6.5 0 0,0 124,32" fill="none" stroke="rgba(0,0,0,0.36)" stroke-width="1" />
        ${isTop ? "<ellipse cx=\"66\" cy=\"8\" rx=\"9\" ry=\"2.6\" fill=\"rgba(0,0,0,0.2)\" />" : ""}
      </svg>
    `;
  }

  function renderStaticSiloHTML(mode) {
    let html = makeTopSpindleSVG();
    for (let i = 0; i < TIERS.length; i++) {
      const z = TIERS.length - i + 1;
      const firstCls = i === 0 ? " audhd-static-tier-first" : "";
      html += `<div class="audhd-static-tier${firstCls}" style="z-index:${z}"><div class="audhd-static-drum-box">${makeStaticCylinderSVG(mode, i === 0)}</div></div>`;
    }
    html += makePedestalSVG();
    return html;
  }

  function initWidget(container) {
    injectStyles();

    const state = {
      tiers: [...PRESETS.alternating.tiers],
      activeTier: PRESETS.alternating.activeTier,
      activePreset: "alternating"
    };
    const animatingLock = new Array(TIERS.length).fill(false);

    container.innerHTML = `
      ${makeSharedDefsSVG()}
      <div class="audhd-widget-header">
        <div>
          <div class="audhd-widget-title">Two Separate Silos vs. One Rotating Tiered Puzzle</div>
          <p class="audhd-widget-sub">Click, drag horizontally, or use arrow keys on any AuDHD tier to spin its face.</p>
        </div>
        <div class="audhd-legend" aria-label="Tier pattern legend">
          <span class="audhd-legend-item"><span class="audhd-swatch audhd-swatch-gold"></span>Gold (Autism)</span>
          <span class="audhd-legend-item"><span class="audhd-swatch audhd-swatch-orange"></span>Orange (ADHD)</span>
          <span class="audhd-legend-item"><span class="audhd-swatch audhd-swatch-mixed"></span>Mixed (Blended)</span>
          <span class="audhd-legend-item"><span class="audhd-swatch audhd-swatch-striped"></span>Striped (Tug-of-War)</span>
        </div>
      </div>

      <div class="audhd-stage">
        <div class="audhd-col">
          <div class="audhd-silo-stack" role="img" aria-label="Autism silo: six uniform solid gold stacked cylinder tiers">
            ${renderStaticSiloHTML("gold")}
          </div>
          <div class="audhd-col-caption">
            <div class="audhd-col-name">Autism Silo</div>
            <div class="audhd-col-note">Uniform gold</div>
          </div>
        </div>

        <div class="audhd-col">
          <div class="audhd-silo-stack" role="img" aria-label="ADHD silo: six uniform solid orange stacked cylinder tiers">
            ${renderStaticSiloHTML("orange")}
          </div>
          <div class="audhd-col-caption">
            <div class="audhd-col-name">ADHD Silo</div>
            <div class="audhd-col-note">Uniform orange</div>
          </div>
        </div>

        <div class="audhd-col audhd-col-interactive-wrap">
          <div class="audhd-col-interactive">
            <div class="audhd-silo-stack" data-audhd-interactive></div>
            <div class="audhd-col-caption">
              <div class="audhd-col-name">AuDHD Rotating Puzzle</div>
              <div class="audhd-col-note">One stack · shifting layers</div>
            </div>
          </div>
        </div>
      </div>

      <div class="audhd-readout" aria-live="polite">
        <div class="audhd-readout-left">
          <span class="audhd-swatch audhd-swatch-gold" data-readout-swatch></span>
          <span data-readout-text></span>
        </div>
        <span class="audhd-readout-mix" data-readout-mix></span>
      </div>

      <div class="audhd-presets-bar">
        <div class="audhd-presets-group" role="group" aria-label="Puzzle presets">
          <button type="button" class="audhd-preset-btn" data-preset="alternating" aria-pressed="true">Alternating Stack</button>
          <button type="button" class="audhd-preset-btn" data-preset="baseline" aria-pressed="false">My Baseline</button>
          <button type="button" class="audhd-preset-btn" data-preset="deepFocus" aria-pressed="false">Deep-Focus Flow</button>
          <button type="button" class="audhd-preset-btn" data-preset="burnoutShift" aria-pressed="false">Burnout Shift</button>
          <button type="button" class="audhd-preset-btn" data-preset="shuffle" aria-pressed="false">Shuffle</button>
        </div>
        <span class="audhd-presets-hint">4 faces per tier</span>
      </div>
    `;

    const interactiveRoot = container.querySelector("[data-audhd-interactive]");

    function renderInteractiveStack() {
      let html = `
        <div class="audhd-spindle-row">
          <div class="audhd-spindle-spacer-l"></div>
          <div class="audhd-spindle-spacer-btn"></div>
          <div class="audhd-spindle-center">${makeTopSpindleSVG()}</div>
          <div class="audhd-spindle-spacer-btn"></div>
          <div class="audhd-spindle-spacer-r"></div>
        </div>
      `;

      TIERS.forEach((tier, i) => {
        const z = TIERS.length - i + 1;
        const stIdx = state.tiers[i];
        const st = STATES[stIdx];
        const firstCls = i === 0 ? " audhd-tier-row-first" : "";
        const activeCls = i === state.activeTier ? " audhd-tier-row-active" : "";

        html += `
          <div class="audhd-tier-row${firstCls}${activeCls}" data-tier-row="${i}" style="z-index:${z}">
            <span class="audhd-tier-label">${tier.label}</span>
            <button type="button" class="audhd-rot-btn" data-rot-dir="-1" data-tier-idx="${i}" aria-label="Rotate ${tier.label} tier left">&#8249;</button>
            <button
              type="button"
              class="audhd-tier-drum"
              data-tier-drum="${i}"
              aria-label="${tier.label} tier: ${st.name}. Click or use left and right arrows to rotate."
              aria-valuetext="${st.name}"
            >
              ${makeInteractiveCylinderSVG(i, stIdx)}
            </button>
            <button type="button" class="audhd-rot-btn" data-rot-dir="1" data-tier-idx="${i}" aria-label="Rotate ${tier.label} tier right">&#8250;</button>
            <span class="audhd-tier-badge" data-tier-badge="${i}">
              <span class="audhd-swatch audhd-swatch-sm ${st.swatchClass}"></span>
              <span class="audhd-badge-text">${st.shortLabel}</span>
            </span>
          </div>
        `;
      });

      html += `
        <div class="audhd-pedestal-row">
          <div class="audhd-spindle-spacer-l"></div>
          <div class="audhd-spindle-spacer-btn"></div>
          <div class="audhd-spindle-center">${makePedestalSVG()}</div>
          <div class="audhd-spindle-spacer-btn"></div>
          <div class="audhd-spindle-spacer-r"></div>
        </div>
      `;

      interactiveRoot.innerHTML = html;
    }

    function updateReadout() {
      const tier = TIERS[state.activeTier];
      const stIdx = state.tiers[state.activeTier];
      const st = STATES[stIdx];
      const swatch = container.querySelector("[data-readout-swatch]");
      const text = container.querySelector("[data-readout-text]");
      const mix = container.querySelector("[data-readout-mix]");

      swatch.className = `audhd-swatch ${st.swatchClass}`;
      text.innerHTML = `<strong>${tier.label} (${st.shortLabel}):</strong> ${tier.notes[stIdx]}`;

      const counts = [0, 0, 0, 0];
      state.tiers.forEach((s) => { counts[s] += 1; });
      const labels = ["Gold", "Orange", "Mixed", "Striped"];
      const parts = [];
      counts.forEach((count, idx) => {
        if (count > 0) parts.push(`${count} ${labels[idx]}`);
      });
      mix.textContent = parts.join(" · ");
    }

    function setActiveTier(tierIdx) {
      state.activeTier = tierIdx;
      container.querySelectorAll("[data-tier-row]").forEach((el, idx) => {
        el.classList.toggle("audhd-tier-row-active", idx === tierIdx);
      });
      updateReadout();
    }

    function syncPresetButtons() {
      container.querySelectorAll(".audhd-preset-btn").forEach((btn) => {
        btn.setAttribute("aria-pressed", btn.dataset.preset === state.activePreset ? "true" : "false");
      });
    }

    function updateTierVisual(tierIdx, targetIdx, stepDir) {
      const oldIdx = state.tiers[tierIdx];
      const row = container.querySelector(`[data-tier-row="${tierIdx}"]`);
      const strip = row.querySelector(`[data-tier-strip="${tierIdx}"]`);
      const cap = row.querySelector(".audhd-tier-cap");
      const drum = row.querySelector(`[data-tier-drum="${tierIdx}"]`);
      const badge = row.querySelector(`[data-tier-badge="${tierIdx}"]`);

      state.tiers[tierIdx] = targetIdx;
      const st = STATES[targetIdx];

      cap.setAttribute("fill", st.capFill);
      drum.setAttribute("aria-label", `${TIERS[tierIdx].label} tier: ${st.name}. Click or use left and right arrows to rotate.`);
      drum.setAttribute("aria-valuetext", st.name);
      badge.innerHTML = `<span class="audhd-swatch audhd-swatch-sm ${st.swatchClass}"></span><span class="audhd-badge-text">${st.shortLabel}</span>`;

      const isWrapForward = stepDir === 1 && oldIdx === 3 && targetIdx === 0;
      const isWrapBackward = stepDir === -1 && oldIdx === 0 && targetIdx === 3;

      if (isWrapForward || isWrapBackward) {
        const animPanelIdx = isWrapForward ? 4 : -1;
        animatingLock[tierIdx] = true;
        strip.classList.remove("audhd-no-anim");
        strip.style.transform = `translateX(${stripXForIndex(animPanelIdx)}px)`;

        const finishWrap = () => {
          strip.removeEventListener("transitionend", finishWrap);
          strip.classList.add("audhd-no-anim");
          strip.style.transform = `translateX(${stripXForIndex(targetIdx)}px)`;
          void strip.getBoundingClientRect();
          strip.classList.remove("audhd-no-anim");
          animatingLock[tierIdx] = false;
        };
        strip.addEventListener("transitionend", finishWrap);
        setTimeout(() => {
          if (animatingLock[tierIdx]) finishWrap();
        }, 420);
      } else {
        strip.classList.remove("audhd-no-anim");
        strip.style.transform = `translateX(${stripXForIndex(targetIdx)}px)`;
      }
    }

    function rotateTier(tierIdx, dir) {
      if (animatingLock[tierIdx]) return;
      const current = state.tiers[tierIdx];
      const next = (current + dir + STATES.length) % STATES.length;
      updateTierVisual(tierIdx, next, dir);
      state.activePreset = null;
      syncPresetButtons();
      setActiveTier(tierIdx);
    }

    function applyPreset(name) {
      let targets;
      let focusTier = state.activeTier;

      if (name === "shuffle") {
        targets = TIERS.map((_, i) => {
          let pick = Math.floor(Math.random() * STATES.length);
          if (pick === state.tiers[i]) pick = (pick + 1) % STATES.length;
          return pick;
        });
        focusTier = 0;
      } else {
        targets = PRESETS[name].tiers;
        focusTier = PRESETS[name].activeTier;
      }

      state.activePreset = name === "shuffle" ? null : name;
      syncPresetButtons();

      targets.forEach((targetIdx, i) => {
        setTimeout(() => {
          updateTierVisual(i, targetIdx, 0);
          if (i === targets.length - 1) setActiveTier(focusTier);
        }, i * 45);
      });
    }

    renderInteractiveStack();
    updateReadout();

    container.querySelectorAll("[data-rot-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        rotateTier(Number(btn.dataset.tierIdx), Number(btn.dataset.rotDir));
      });
    });

    container.querySelectorAll("[data-tier-drum]").forEach((drum) => {
      const idx = Number(drum.dataset.tierDrum);
      let startX = null;
      let dragged = false;

      drum.addEventListener("pointerdown", (e) => {
        startX = e.clientX;
        dragged = false;
        drum.setPointerCapture(e.pointerId);
        setActiveTier(idx);
      });

      drum.addEventListener("pointermove", (e) => {
        if (startX === null) return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) >= 24) {
          dragged = true;
          rotateTier(idx, dx < 0 ? 1 : -1);
          startX = e.clientX;
        }
      });

      drum.addEventListener("pointerup", () => {
        if (startX !== null && !dragged) {
          rotateTier(idx, 1);
        }
        startX = null;
        dragged = false;
      });

      drum.addEventListener("pointercancel", () => {
        startX = null;
        dragged = false;
      });

      drum.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
          e.preventDefault();
          rotateTier(idx, 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          rotateTier(idx, -1);
        }
      });

      drum.addEventListener("mouseenter", () => setActiveTier(idx));
    });

    container.querySelectorAll(".audhd-preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
    });
  }

  function boot() {
    const mount = document.getElementById(MOUNT_ID);
    if (mount && !mount.dataset.audhdInit) {
      mount.dataset.audhdInit = "true";
      initWidget(mount);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
