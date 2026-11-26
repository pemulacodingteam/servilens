import { SITE } from "@/config/site";

export function DottedWordmark() {
  return (
    <svg
      viewBox="0 0 1120 240"
      className="block h-auto w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="dot-matrix"
          width="9"
          height="9"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="3" cy="3" r="1.8" fill="#4b5563" fillOpacity="0.65" />
          <circle cx="7" cy="7" r="1.2" fill="#2563eb" fillOpacity="0.35" />
        </pattern>
      </defs>
      <text
        x="50%"
        y="200"
        textAnchor="middle"
        fontWeight="700"
        fontSize="220"
        textLength="1080"
        lengthAdjust="spacing"
        fill="url(#dot-matrix)"
        style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
      >
        {SITE.name}
      </text>
    </svg>
  );
}
