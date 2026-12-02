import type { HauntLevel } from "./types";

export const HAUNT: Record<
  HauntLevel,
  {
    label: string;
    text: string;
    bar: string;
    border: string;
    blurb: string;
    /** Liquid gradient for the gauge fill. */
    fill: string;
    /** Sets --glow for the `glass` utility. */
    glow: string;
    /** Glow behind the big percentage. */
    numeral: string;
  }
> = {
  calm: {
    label: "Calm",
    text: "text-ecto",
    bar: "bg-ecto",
    border: "border-ecto/40",
    blurb: "The crypt is quiet. Only dust stirs.",
    fill: "bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-300",
    glow: "[--glow:rgb(16_185_129/0.45)]",
    numeral: "[text-shadow:0_0_22px_rgb(16_185_129/0.55)]",
  },
  uneasy: {
    label: "Uneasy",
    text: "text-phantom-soft",
    bar: "bg-phantom",
    border: "border-phantom/60",
    blurb: "Floorboards creak. Something watches your wallet.",
    fill: "bg-gradient-to-r from-purple-900 via-phantom to-phantom-soft",
    glow: "[--glow:rgb(168_85_247/0.5)]",
    numeral: "[text-shadow:0_0_22px_rgb(168_85_247/0.6)]",
  },
  possessed: {
    label: "Possessed",
    text: "text-blood",
    bar: "bg-blood",
    border: "border-blood/70",
    blurb: "The vault howls! Banish a bill before it consumes you.",
    fill: "bg-gradient-to-r from-rose-900 via-blood to-rose-400",
    glow: "[--glow:rgb(225_29_72/0.55)]",
    numeral: "[text-shadow:0_0_22px_rgb(225_29_72/0.65)]",
  },
};
