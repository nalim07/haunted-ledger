import { Cloud, Code, CircleHelp, Dumbbell, House, Tv, Utensils, Zap } from "lucide-react";
import type { Category } from "@/lib/types";

const ICONS = {
  Streaming: Tv,
  Cloud,
  Fitness: Dumbbell,
  Utilities: Zap,
  Housing: House,
  Food: Utensils,
  Software: Code,
  Other: CircleHelp,
} as const;

export function CategoryIcon({ category, className }: { category: Category; className?: string }) {
  const Icon = ICONS[category];
  return <Icon aria-hidden className={className} />;
}
