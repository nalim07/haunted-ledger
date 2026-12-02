/** Minimalist gothic corner brackets for a panel. Decorative. Colored by `currentColor`. */
const CORNERS = [
  "left-2 top-2",
  "right-2 top-2 -scale-x-100",
  "bottom-2 left-2 -scale-y-100",
  "bottom-2 right-2 -scale-x-100 -scale-y-100",
] as const;

export function CornerOrnaments({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {CORNERS.map((pos) => (
        <svg
          key={pos}
          viewBox="0 0 48 48"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`absolute h-9 w-9 opacity-70 sm:h-11 sm:w-11 ${pos}`}
        >
          <path d="M2 46 V17 Q2 2 17 2 H46" strokeWidth="1.6" />
          <path d="M8 46 V21 Q8 8 21 8 H46" strokeWidth="0.8" opacity="0.55" />
          <path d="M15 15 l5 5 -5 5 -5 -5 z" fill="currentColor" stroke="none" opacity="0.9" />
          <circle cx="46" cy="2" r="1.7" fill="currentColor" stroke="none" />
          <circle cx="2" cy="46" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      ))}
    </div>
  );
}
