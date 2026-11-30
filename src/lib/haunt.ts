import type { HauntLevel } from "./types";

export const HAUNT: Record<
  HauntLevel,
  { label: string; text: string; bar: string; border: string; blurb: string }
> = {
  calm: {
    label: "Calm",
    text: "text-ecto",
    bar: "bg-ecto",
    border: "border-ecto/40",
    blurb: "The crypt is quiet. Only dust stirs.",
  },
  uneasy: {
    label: "Uneasy",
    text: "text-phantom-soft",
    bar: "bg-phantom",
    border: "border-phantom/60",
    blurb: "Floorboards creak. Something watches your wallet.",
  },
  possessed: {
    label: "Possessed",
    text: "text-blood",
    bar: "bg-blood",
    border: "border-blood/70",
    blurb: "The vault howls! Banish a bill before it consumes you.",
  },
};
