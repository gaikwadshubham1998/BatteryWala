export default function AnimatedBatteryGraphic({ size = 118 }) {
  return (
    <div className="d-inline-flex align-items-center justify-content-center bw-float-icon">
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bwRedBody" x1="30" y1="32" x2="90" y2="94" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF233C" />
            <stop offset="55%" stopColor="#D90429" />
            <stop offset="100%" stopColor="#8D0801" />
          </linearGradient>
          <linearGradient id="bwGreenCharge" x1="40" y1="42" x2="80" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="bwRingGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EF233C" />
            <stop offset="50%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#EF233C" />
          </linearGradient>
        </defs>

        {/* Outer Rotating Red-Green Energy Ring */}
        <circle
          cx="60"
          cy="60"
          r="55"
          fill="#1B0509"
          fillOpacity="0.88"
          stroke="url(#bwRingGrad)"
          strokeWidth="3"
          strokeDasharray="8 5"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from="0 60 60"
            to="360 60 60"
            dur="18s"
            repeatCount="indefinite"
          />
        </circle>

        {/* Battery Terminals */}
        <rect x="42" y="25" width="12" height="8" rx="2.5" fill="#22C55E" />
        <rect x="66" y="25" width="12" height="8" rx="2.5" fill="#EF233C" />

        {/* Main Red Battery Body */}
        <rect
          x="32"
          y="33"
          width="56"
          height="56"
          rx="9"
          fill="url(#bwRedBody)"
          stroke="#FCA5A5"
          strokeWidth="2"
        />

        {/* Gloss Highlight */}
        <rect x="35" y="36" width="50" height="8" rx="4" fill="#FFFFFF" opacity="0.16" />

        {/* Animated Green Charge Bars */}
        <rect x="40" y="72" width="40" height="10" rx="2.5" fill="url(#bwGreenCharge)">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="1.4s" repeatCount="indefinite" />
        </rect>
        <rect x="40" y="59" width="40" height="10" rx="2.5" fill="url(#bwGreenCharge)">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="1.4s" begin="0.25s" repeatCount="indefinite" />
        </rect>
        <rect x="40" y="46" width="40" height="10" rx="2.5" fill="#4ADE80">
          <animate attributeName="opacity" values="0.2;1;0.2" dur="1.4s" begin="0.5s" repeatCount="indefinite" />
        </rect>

        {/* Center High-Voltage Bolt */}
        <path d="M63 40L50 61h8l-2 17 14-20h-8l1-18z" fill="#FFFFFF" opacity="0.96">
          <animate attributeName="opacity" values="0.75;1;0.75" dur="1.1s" repeatCount="indefinite" />
        </path>
      </svg>
    </div>
  );
}
