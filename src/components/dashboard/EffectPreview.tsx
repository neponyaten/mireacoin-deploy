import { Flame, Orbit, Sparkles, Waves, Zap } from "lucide-react";
import type { CSSProperties } from "react";
import type { VfxItem } from "@/lib/types/domain";

export const rarityNames = {
  COMMON: "Обычная редкость",
  RARE: "Редкий предмет",
  EPIC: "Эпический предмет",
  LEGENDARY: "Легендарный предмет",
  ARTIFACT: "Артефакт",
};

const icons = { COSMIC: Orbit, ELECTRIC: Zap, ENERGY: Waves, FIRE: Flame, PREMIUM: Sparkles };

export function EffectPreview({ effect }: { effect: VfxItem }) {
  const Icon = icons[effect.category];
  return (
    <span className="mc-effect-preview" style={{ "--effect-color": effect.color } as CSSProperties} aria-hidden="true">
      <Icon size={42} strokeWidth={1.5} />
    </span>
  );
}
