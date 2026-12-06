export function PackCollectLogo({
  width = 26,
  height = 26,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 64 64"
      fill="none"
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