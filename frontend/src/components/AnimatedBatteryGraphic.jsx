export default function AnimatedBatteryGraphic() {
  return (
    <div className="d-inline-flex align-items-center justify-content-center bw-float-icon">
      <svg width="110" height="110" viewBox="0 0 110 110" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="55" cy="55" r="52" fill="#0B1F3A" stroke="#FFD600" strokeWidth="2.5" strokeDasharray="6 4">
          <animateTransform attributeName="transform" type="rotate" from="0 55 55" to="360 55 55" dur="22s" repeatCount="indefinite" />
        </circle>
        <rect x="31" y="34" width="48" height="46" rx="7" fill="#132D52" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="41" y="27" width="10" height="7" rx="2" fill="#FFD600" />
        <rect x="59" y="27" width="10" height="7" rx="2" fill="#FFD600" />
        <rect x="37" y="64" width="36" height="9" rx="2" fill="#16A34A">
          <animate attributeName="opacity" values="0.6;1;0.6" dur="1.6s" repeatCount="indefinite" />
        </rect>
        <rect x="37" y="52" width="36" height="9" rx="2" fill="#FFD600">
          <animate attributeName="opacity" values="0.3;1;0.3" dur="1.6s" begin="0.3s" repeatCount="indefinite" />
        </rect>
        <rect x="37" y="40" width="36" height="9" rx="2" fill="#FFD600">
          <animate attributeName="opacity" values="0.15;1;0.15" dur="1.6s" begin="0.6s" repeatCount="indefinite" />
        </rect>
        <path d="M58 40L47 57h7l-2 15 11-17h-7l2-15z" fill="#FFFFFF" opacity="0.92">
          <animate attributeName="opacity" values="0.7;1;0.7" dur="1.2s" repeatCount="indefinite" />
        </path>
      </svg>
    </div>
  );
}
