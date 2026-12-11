// Illustration for the home page hero. Replace it with real shop photos any time from Admin > Banners.
export default function HeroArt() {
  return (
    <svg viewBox="0 0 520 400" role="img" aria-label="A laptop and a phone being repaired with a wrench" className="h-auto w-full max-w-lg">
      <defs>
        <linearGradient id="scr" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <ellipse cx="260" cy="360" rx="220" ry="18" fill="#000" opacity="0.18" />
      <g>
        <rect x="90" y="60" width="340" height="226" rx="14" fill="#e2e8f0" />
        <rect x="104" y="74" width="312" height="198" rx="6" fill="url(#scr)" />
        <rect x="130" y="102" width="150" height="12" rx="6" fill="#fff" opacity="0.85" />
        <rect x="130" y="126" width="210" height="9" rx="4.5" fill="#fff" opacity="0.5" />
        <rect x="130" y="144" width="180" height="9" rx="4.5" fill="#fff" opacity="0.5" />
        <rect x="130" y="190" width="96" height="34" rx="8" fill="#fff" />
        <path d="M60 286 H460 L440 316 Q436 322 428 322 H92 Q84 322 80 316 Z" fill="#cbd5e1" />
        <rect x="220" y="292" width="80" height="6" rx="3" fill="#94a3b8" />
      </g>
      <g className="animate-floaty">
        <rect x="318" y="150" width="124" height="220" rx="22" fill="#0f172a" />
        <rect x="326" y="164" width="108" height="192" rx="14" fill="#fff" />
        <rect x="372" y="156" width="16" height="4" rx="2" fill="#475569" />
        <path d="M358 186 L378 232 L356 262 L392 300 L372 340" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinejoin="round" opacity="0.8" />
        <circle cx="380" cy="308" r="28" fill="#16a34a" />
        <path d="M367 308 l10 10 l18 -21" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(40 180) rotate(-28)">
        <rect x="0" y="40" width="190" height="26" rx="13" fill="#fbbf24" />
        <path d="M190 53 a50 50 0 1 0 0 0" fill="none" />
        <path d="M-6 53 a34 34 0 0 1 34 -34 v22 h28 v24 h-28 v22 a34 34 0 0 1 -34 -34z" fill="#94a3b8" />
      </g>
    </svg>
  );
}
