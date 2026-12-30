interface NetSentinelLogoProps {
  compact?: boolean;
}

export function NetSentinelLogo({ compact = false }: NetSentinelLogoProps) {
  return (
    <div className="flex flex-col items-center select-none">
      <div className="relative flex items-center justify-center">
        <div
          className="absolute inset-0 rounded-full bg-cyan-500/20 blur-xl"
          aria-hidden="true"
        />
        <svg
          width={compact ? 34 : 52}
          height={compact ? 38 : 58}
          viewBox="0 0 64 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative"
          aria-label="NetSentinel Shield Logo"
        >
          <defs>
            <linearGradient id="nsShieldOuter" x1="10" y1="4" x2="54" y2="68" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="55%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="nsShieldInner" x1="32" y1="10" x2="32" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0C244A" />
              <stop offset="100%" stopColor="#051126" />
            </linearGradient>
          </defs>
          <path
            d="M32 3L57 12.5V31.5C57 48.2 46.2 61.8 32 68C17.8 61.8 7 48.2 7 31.5V12.5L32 3Z"
            fill="url(#nsShieldInner)"
            stroke="url(#nsShieldOuter)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <path
            d="M32 9.5L51 16.7V31.2C51 44.3 42.6 55.3 32 60.5C21.4 55.3 13 44.3 13 31.2V16.7L32 9.5Z"
            stroke="#22D3EE"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Padlock shackle */}
          <path
            d="M25 31V26.5C25 22.634 28.134 19.5 32 19.5C35.866 19.5 39 22.634 39 26.5V31"
            stroke="#67E8F9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Padlock body */}
          <rect
            x="21.5"
            y="30.5"
            width="21"
            height="17"
            rx="3.5"
            fill="#0A2347"
            stroke="#67E8F9"
            strokeWidth="2.6"
          />
          <circle cx="32" cy="37.5" r="2.3" fill="#22D3EE" />
          <path
            d="M32 39.5V43"
            stroke="#22D3EE"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <>
          <span className="mt-2 text-lg font-bold tracking-tight text-white">
            Net<span className="text-cyan-400">Sentinel</span>
          </span>
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-slate-400">
            Secure · Monitor · Protect
          </span>
        </>
      )}
    </div>
  );
}
