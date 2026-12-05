export function PackCollectLogo({
  className = "h-7 w-7",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M22 11A22 22 0 0 1 48 17"
        stroke="#1f7a5c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M44 10L50 18L41 20"
        stroke="#1f7a5c"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53 28A22 22 0 0 1 38 52"
        stroke="#1f7a5c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M45 53L36 53L39 45"
        stroke="#1f7a5c"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 51A22 22 0 0 1 13 24"
        stroke="#1f7a5c"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M8 29L13 21L18 28"
        stroke="#1f7a5c"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="16" fill="#ffffff" />
      <text
        x="32"
        y="31"
        textAnchor="middle"
        fill="#1f7a5c"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="0.2"
      >
        Pack &amp;
      </text>
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fill="#1f7a5c"
        fontSize="8.5"
        fontWeight="700"
        letterSpacing="0.2"
      >
        Collect
      </text>
    </svg>
  );
}

export function BenefitIllustration({
  variant,
}: {
  variant: "savings" | "delivery" | "circular";
}) {
  if (variant === "savings") {
    return (
      <svg viewBox="0 0 126 108" fill="none" className="h-[108px] w-[126px]">
        <rect x="14" y="18" width="76" height="68" rx="18" fill="#f5f5f3" />
        <rect x="26" y="34" width="34" height="8" rx="4" fill="#ffe28a" />
        <rect x="26" y="48" width="46" height="8" rx="4" fill="#ffa896" />
        <rect x="26" y="62" width="28" height="8" rx="4" fill="#a0e5f5" />
        <circle cx="88" cy="68" r="22" fill="#1f7a5c" />
        <path
          d="M79 68L85 74L98 61"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (variant === "delivery") {
    return (
      <svg viewBox="0 0 126 108" fill="none" className="h-[108px] w-[126px]">
        <rect x="18" y="54" width="44" height="32" rx="8" fill="#ffa896" />
        <rect x="66" y="46" width="42" height="40" rx="8" fill="#a0e5f5" />
        <rect x="38" y="22" width="46" height="28" rx="8" fill="#d2b8f5" />
        <path
          d="M54 36H68M61 29V43"
          stroke="#141412"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 126 108" fill="none" className="h-[108px] w-[126px]">
      <circle cx="63" cy="54" r="38" fill="#bfe6c8" fillOpacity="0.45" />
      <rect x="43" y="36" width="40" height="36" rx="8" fill="#ffffff" stroke="#1f7a5c" strokeWidth="2.5" />
      <path
        d="M36 28A32 32 0 0 1 88 26"
        stroke="#1f7a5c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M84 19L91 27L81 29"
        stroke="#1f7a5c"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M90 80A32 32 0 0 1 38 82"
        stroke="#1f7a5c"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M42 89L35 81L45 79"
        stroke="#1f7a5c"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StepIllustration({ step }: { step: 1 | 2 | 3 | 4 }) {
  if (step === 1) {
    return (
      <svg viewBox="0 0 230 150" fill="none" className="mt-6 h-[150px] w-[230px]">
        <rect x="16" y="14" width="198" height="122" rx="20" fill="#f5f5f3" />
        <rect x="68" y="26" width="94" height="98" rx="16" fill="#ffffff" stroke="#141412" strokeWidth="2" />
        <rect x="82" y="42" width="66" height="18" rx="9" fill="#ffe28a" />
        <rect x="82" y="68" width="66" height="18" rx="9" fill="#ffa896" />
        <rect x="82" y="94" width="66" height="18" rx="9" fill="#1f7a5c" />
      </svg>
    );
  }
  if (step === 2) {
    return (
      <svg viewBox="0 0 230 150" fill="none" className="mt-6 h-[150px] w-[230px]">
        <rect x="16" y="14" width="198" height="122" rx="20" fill="#f5f5f3" />
        <rect x="38" y="48" width="102" height="54" rx="12" fill="#ffffff" stroke="#141412" strokeWidth="2" />
        <path d="M140 62H172L188 80V102H140V62Z" fill="#ffe28a" stroke="#141412" strokeWidth="2" />
        <circle cx="68" cy="106" r="12" fill="#141412" />
        <circle cx="164" cy="106" r="12" fill="#141412" />
        <circle cx="88" cy="75" r="14" fill="#bfe6c8" />
      </svg>
    );
  }
  if (step === 3) {
    return (
      <svg viewBox="0 0 230 150" fill="none" className="mt-6 h-[150px] w-[230px]">
        <rect x="16" y="14" width="198" height="122" rx="20" fill="#f5f5f3" />
        <rect x="44" y="64" width="142" height="44" rx="12" fill="#ffffff" stroke="#141412" strokeWidth="2" />
        <rect x="56" y="48" width="44" height="22" rx="8" fill="#ffe28a" />
        <rect x="108" y="44" width="66" height="26" rx="8" fill="#bfe6c8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 230 150" fill="none" className="mt-6 h-[150px] w-[230px]">
      <rect x="16" y="14" width="198" height="122" rx="20" fill="#f5f5f3" />
      <rect x="52" y="48" width="76" height="58" rx="12" fill="#a0e5f5" stroke="#141412" strokeWidth="2" />
      <circle cx="154" cy="76" r="26" fill="#1f7a5c" />
      <text
        x="154"
        y="83"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="20"
        fontWeight="700"
      >
        €
      </text>
    </svg>
  );
}