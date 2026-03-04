interface FridgeLogoProps {
  className?: string;
  size?: number;
}

export default function FridgeLogo({ className = '', size = 36 }: FridgeLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 48"
      width={size}
      height={size}
      className={className}
      aria-hidden
    >
      {/* Fridge body - light so smiley shows up */}
      <rect
        x="2"
        y="2"
        width="36"
        height="44"
        rx="4"
        fill="#f1f5f9"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      {/* Horizontal line: top door (freezer) vs bottom door (fridge) */}
      <line
        x1="2"
        y1="24"
        x2="38"
        y2="24"
        stroke="#94a3b8"
        strokeWidth="1.2"
      />
      {/* Smiley face on bottom door - dark so it's visible on light fridge */}
      <g fill="#475569" stroke="#475569" strokeWidth="1.2" strokeLinecap="round">
        <circle cx="16" cy="32" r="2" fill="#475569" />
        <circle cx="24" cy="32" r="2" fill="#475569" />
        <path d="M 14 38 Q 20 44 26 38" strokeWidth="1.5" fill="none" />
      </g>
    </svg>
  );
}
