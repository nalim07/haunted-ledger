export type SpiritMood = "calm" | "soon" | "overdue" | "breaker";

interface Props {
  mood: SpiritMood;
  className?: string;
}

const TONE: Record<SpiritMood, string> = {
  calm: "text-zinc-400",
  soon: "text-phantom-soft",
  overdue: "text-rose-400",
  breaker: "text-blood",
};

const WAVY = "M10 57 V30 C10 15 20 6 32 6 C44 6 54 15 54 30 V57 L47 51 L40 59 L32 51 L24 59 L17 51 Z";
const TATTERED = "M10 58 V30 C10 15 20 6 32 6 C44 6 54 15 54 30 V58 L50 47 L44 60 L38 47 L32 61 L26 47 L20 59 L14 47 Z";

const face = "fill-none stroke-obsidian";

/**
 * Hand-drawn spirits, one per mood. Decorative: the card also states its status in text.
 *  calm: asleep (lurking), soon: wide-eyed and waving (due within 5 days),
 *  overdue: furious with raised claws, breaker: horned and grinning (pushes you over budget).
 */
export function SpiritIcon({ mood, className = "" }: Props) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      className={`shrink-0 drop-shadow-[0_0_8px_currentColor] ${TONE[mood]} ${className}`}
    >
      {mood === "soon" && (
        <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.9">
          <path d="M11 40 Q3 38 4 28" />
          <path d="M53 40 Q61 38 60 28" />
        </g>
      )}
      {mood === "overdue" && (
        <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" opacity="0.9">
          <path d="M11 36 Q2 30 5 16" />
          <path d="M53 36 Q62 30 59 16" />
        </g>
      )}
      {mood === "breaker" && (
        <g fill="currentColor">
          <path d="M19 14 Q13 3 6 4 Q8 14 20 21 Z" />
          <path d="M45 14 Q51 3 58 4 Q56 14 44 21 Z" />
        </g>
      )}

      <path d={mood === "overdue" ? TATTERED : WAVY} fill="currentColor" fillOpacity="0.94" />
      <ellipse cx="22" cy="17" rx="7" ry="4" fill="white" opacity="0.2" transform="rotate(-24 22 17)" />

      {mood === "calm" && (
        <g className={face} strokeWidth="2.4" strokeLinecap="round">
          <path d="M19 30 q4.5 4.5 9 0" />
          <path d="M36 30 q4.5 4.5 9 0" />
          <path d="M28.5 41 q3.5 2.4 7 0" />
        </g>
      )}

      {mood === "soon" && (
        <g>
          <circle cx="24" cy="30" r="5" className="fill-obsidian" />
          <circle cx="40" cy="30" r="5" className="fill-obsidian" />
          <circle cx="25.6" cy="28.4" r="1.6" className="fill-bone" />
          <circle cx="41.6" cy="28.4" r="1.6" className="fill-bone" />
          <ellipse cx="32" cy="43" rx="3.4" ry="4" className="fill-obsidian" />
        </g>
      )}

      {mood === "overdue" && (
        <g>
          <g className={face} strokeWidth="2.8" strokeLinecap="round">
            <path d="M17 23 L29 29" />
            <path d="M47 23 L35 29" />
          </g>
          <circle cx="24" cy="33" r="3.4" className="fill-obsidian" />
          <circle cx="40" cy="33" r="3.4" className="fill-obsidian" />
          <path
            d="M20 46 L24.5 41 L28.5 46 L32 41 L35.5 46 L39.5 41 L44 46"
            className={face}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {mood === "breaker" && (
        <g>
          <ellipse cx="23.5" cy="31" rx="4.4" ry="5.6" className="fill-obsidian" />
          <ellipse cx="40.5" cy="31" rx="4.4" ry="5.6" className="fill-obsidian" />
          <ellipse cx="23.5" cy="31" rx="1.1" ry="4.4" className="fill-bone" />
          <ellipse cx="40.5" cy="31" rx="1.1" ry="4.4" className="fill-bone" />
          <path d="M18 41 Q32 57 46 41 Z" className="fill-obsidian" />
          <path d="M24 43 l2.6 6 l2.4 -5.4 z M35 43.6 l2.4 5.4 l2.6 -6 z" className="fill-bone" />
        </g>
      )}
    </svg>
  );
}
