const LoginIllustration = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-5 shadow-2xl shadow-slate-950/50">
      <div className="absolute -left-12 -top-12 h-36 w-36 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="absolute -bottom-12 -right-12 h-36 w-36 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="relative z-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
            Mercado ao vivo
          </div>
          <span className="rounded-md border border-white/5 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-widest text-slate-500">
            Spread 0.92%
          </span>
        </div>
        <svg viewBox="0 0 420 180" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="lineGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <linearGradient id="areaGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(34, 211, 238, 0.2)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0)" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <rect width="420" height="180" rx="16" fill="rgba(15, 23, 42, 0.6)" />
          <path
            d="M30 128 C 55 140 80 140 105 120 C 130 100 155 115 180 95 C 205 75 230 85 255 70 C 280 55 305 65 330 50 C 355 35 380 45 390 40"
            fill="none"
            stroke="url(#lineGlow)"
            strokeWidth="2.5"
            strokeLinecap="round"
            filter="url(#glow)"
          />
          <path
            d="M30 128 C 55 140 80 140 105 120 C 130 100 155 115 180 95 C 205 75 230 85 255 70 C 280 55 305 65 330 50 C 355 35 380 45 390 40 L 390 180 L 30 180 Z"
            fill="url(#areaGlow)"
            opacity="0.6"
          />
          {[
            { cx: 30, cy: 128 },
            { cx: 105, cy: 120 },
            { cx: 180, cy: 95 },
            { cx: 255, cy: 70 },
            { cx: 330, cy: 50 },
            { cx: 390, cy: 40 },
          ].map((dot, i) => (
            <circle key={i} cx={dot.cx} cy={dot.cy} r="3" fill="#0f172a" stroke="#22d3ee" strokeWidth="2" />
          ))}
          <g opacity="0.3">
            {[40, 80, 120, 160].map((y) => (
              <line key={y} x1="30" y1={y} x2="390" y2={y} stroke="#334155" strokeWidth="0.5" strokeDasharray="4 4" />
            ))}
          </g>
          <g transform="translate(30, 145)">
            {[
              { x: 0, h: 28, fill: "#22d3ee" },
              { x: 20, h: 36, fill: "#38bdf8" },
              { x: 40, h: 22, fill: "#818cf8" },
              { x: 60, h: 40, fill: "#22d3ee" },
              { x: 80, h: 18, fill: "#38bdf8" },
              { x: 100, h: 32, fill: "#818cf8" },
              { x: 120, h: 26, fill: "#22d3ee" },
              { x: 140, h: 38, fill: "#38bdf8" },
              { x: 160, h: 20, fill: "#818cf8" },
              { x: 180, h: 34, fill: "#22d3ee" },
              { x: 200, h: 28, fill: "#38bdf8" },
              { x: 220, h: 42, fill: "#818cf8" },
              { x: 240, h: 24, fill: "#22d3ee" },
              { x: 260, h: 30, fill: "#38bdf8" },
              { x: 280, h: 16, fill: "#818cf8" },
              { x: 300, h: 36, fill: "#22d3ee" },
              { x: 320, h: 22, fill: "#38bdf8" },
              { x: 340, h: 38, fill: "#818cf8" },
            ].map((bar, i) => (
              <rect key={i} x={bar.x} y={-bar.h + 28} width="12" height={bar.h} rx="4" fill={bar.fill} opacity="0.7" />
            ))}
          </g>
        </svg>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">USD/MZN</p>
            <p className="mt-1 text-sm font-semibold text-white">72,35</p>
            <p className="text-[10px] text-emerald-400">+0.24%</p>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">EUR/MZN</p>
            <p className="mt-1 text-sm font-semibold text-white">84,10</p>
            <p className="text-[10px] text-emerald-400">+0.17%</p>
          </div>
          <div className="rounded-xl border border-white/5 bg-white/[0.03] p-3">
            <p className="text-[10px] uppercase tracking-wider text-slate-500">ZAR/MZN</p>
            <p className="mt-1 text-sm font-semibold text-white">4,82</p>
            <p className="text-[10px] text-rose-400">-0.08%</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginIllustration;
