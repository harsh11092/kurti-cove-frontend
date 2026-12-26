
"use client";

export function ClothsBagBack({
  handleAngle = 0,
  tissueOpacity = 0.85,
  shadowScale = 1,
}) {
  return (
    <div className="relative w-full h-full pointer-events-none select-none">
      <div
        className="absolute -bottom-5 left-[10%] right-[4%] h-7 rounded-full blur-xl transition-transform duration-150"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(46,34,27,0.22) 0%, rgba(46,34,27,0.06) 58%, transparent 78%)",
          transform: `scaleX(${shadowScale}) scaleY(${0.85 + (shadowScale - 1) * 0.4})`,
        }}
      />

      <svg
        viewBox="0 0 360 400"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bagInteriorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3B2F28" />
            <stop offset="45%" stopColor="#2A201B" />
            <stop offset="100%" stopColor="#1B1411" />
          </linearGradient>

          <linearGradient id="bagBackEdgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DDD0C3" />
            <stop offset="85%" stopColor="#CBBBAE" />
            <stop offset="100%" stopColor="#BDA999" />
          </linearGradient>

          <linearGradient id="handleBackGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2E231D" />
            <stop offset="50%" stopColor="#4A3A30" />
            <stop offset="100%" stopColor="#261C17" />
          </linearGradient>
        </defs>

        <g
          style={{
            transformOrigin: "196px 128px",
            transform: `rotate(${handleAngle * 0.55}deg)`,
          }}
        >
          <path
            d="M 140 132 C 142 52, 250 52, 252 132"
            fill="none"
            stroke="url(#handleBackGrad)"
            strokeWidth="7.5"
            strokeLinecap="round"
            opacity="0.82"
          />

          <path
            d="M 142 130 C 145 56, 248 56, 250 130"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        <polygon points="56,112 316,112 308,150 48,150" fill="url(#bagBackEdgeGrad)" />
        <polygon points="54,118 310,118 302,175 46,175" fill="url(#bagInteriorGrad)" />
        <polygon points="286,118 316,112 320,165 294,165" fill="#4A3B31" opacity="0.6" />

        <g opacity={tissueOpacity}>
          <path
            d="M 66 130 Q 108 112 146 128 T 236 124 Q 268 114 294 128 L 292 162 L 62 162 Z"
            fill="#FAF5F0"
            opacity="0.92"
          />

          <path
            d="M 88 126 Q 130 116 170 131 T 274 125 L 270 156 L 84 156 Z"
            fill="#EFE5DC"
            opacity="0.72"
          />
        </g>
      </svg>
    </div>
  );
}

export function ClothsBagFront({ handleAngle = 0 }) {
  return (
    <div className="relative w-full h-full pointer-events-none select-none">
      <svg
        viewBox="0 0 360 400"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bagFrontPaper" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FAF4EE" />
            <stop offset="52%" stopColor="#F1E6DC" />
            <stop offset="100%" stopColor="#E4D4C6" />
          </linearGradient>

          <linearGradient id="bagTopFold" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6D8CB" />
            <stop offset="30%" stopColor="#F5ECE4" />
            <stop offset="100%" stopColor="#E8DACE" />
          </linearGradient>

          <linearGradient id="bagRightSide" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DECDBE" />
            <stop offset="55%" stopColor="#CBB7A6" />
            <stop offset="100%" stopColor="#BA9F8B" />
          </linearGradient>

          <linearGradient id="bagRightTriangle" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C3AF9E" />
            <stop offset="100%" stopColor="#AE9785" />
          </linearGradient>

          <linearGradient id="handleFrontGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1B1410" />
            <stop offset="32%" stopColor="#3B2E26" />
            <stop offset="68%" stopColor="#2A201A" />
            <stop offset="100%" stopColor="#16110E" />
          </linearGradient>

          <linearGradient id="bagSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="28%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="70%" stopColor="rgba(34,28,25,0.0)" />
            <stop offset="100%" stopColor="rgba(34,28,25,0.09)" />
          </linearGradient>
        </defs>

        <polygon points="296,128 318,112 340,350 308,376" fill="url(#bagRightSide)" />
        <line x1="318" y1="112" x2="323" y2="362" stroke="rgba(75,58,47,0.22)" strokeWidth="1.2" />
        <polygon points="318,112 329,235 340,350 323,362" fill="url(#bagRightTriangle)" opacity="0.32" />

        <polygon points="42,128 296,128 308,376 26,376" fill="url(#bagFrontPaper)" />
        <polygon points="42,128 296,128 308,376 26,376" fill="url(#bagSheen)" />

        <line x1="296" y1="128" x2="308" y2="376" stroke="rgba(255,255,255,0.45)" strokeWidth="1.1" />
        <line x1="27" y1="364" x2="307" y2="364" stroke="rgba(120,98,82,0.16)" strokeWidth="1" />

        <polygon points="42,128 296,128 297,140 41,140" fill="url(#bagTopFold)" />
        <line x1="41" y1="140" x2="297" y2="140" stroke="rgba(115,92,76,0.18)" strokeWidth="1" />

        <circle cx="114" cy="152" r="6" fill="#2A211C" />
        <circle cx="114" cy="152" r="7.5" fill="none" stroke="#C8A97E" strokeWidth="1.1" opacity="0.65" />

        <circle cx="222" cy="152" r="6" fill="#2A211C" />
        <circle cx="222" cy="152" r="7.5" fill="none" stroke="#C8A97E" strokeWidth="1.1" opacity="0.65" />

        {/* CLOTHS Branding */}
        <g transform="translate(168, 250) skewX(1.2)">
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fill="#241D19"
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              fontSize: "42px",
              fontWeight: 500,
              letterSpacing: "0.24em",
            }}
          >
            CLOTHS
          </text>

          <line
            x1="-46"
            y1="14"
            x2="46"
            y2="14"
            stroke="#8E6C67"
            strokeWidth="0.9"
            opacity="0.55"
          />

          <text
            x="0"
            y="30"
            textAnchor="middle"
            fill="#6C615B"
            style={{
              fontFamily: '"DM Sans", sans-serif',
              fontSize: "8.5px",
              fontWeight: 500,
              letterSpacing: "0.32em",
            }}
          >
            ATELIER
          </text>
        </g>

        <g
          opacity="0.16"
          style={{
            transformOrigin: "168px 152px",
            transform: `rotate(${handleAngle}deg)`,
          }}
        >
          <path
            d="M 114 156 C 118 68, 226 68, 228 156"
            fill="none"
            stroke="#241B16"
            strokeWidth="9"
            strokeLinecap="round"
            transform="translate(5, 6)"
          />
        </g>

        <g
          style={{
            transformOrigin: "168px 152px",
            transform: `rotate(${handleAngle}deg)`,
          }}
        >
          <path
            d="M 114 152 C 116 64, 220 64, 222 152"
            fill="none"
            stroke="url(#handleFrontGrad)"
            strokeWidth="8.5"
            strokeLinecap="round"
          />

          <path
            d="M 116 149 C 120 68, 217 68, 220 149"
            fill="none"
            stroke="rgba(255,244,234,0.2)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}
