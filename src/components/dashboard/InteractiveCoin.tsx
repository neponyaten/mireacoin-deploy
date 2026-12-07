"use client";

import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Bolt, Flame, Snowflake, Waves, Zap } from "lucide-react";
import type { CoinItem, VfxItem } from "@/lib/types/domain";

const CoinCanvas = dynamic(() => import("./CoinCanvas"), { ssr: false });

const designs = {
  COMMON: { colors: ["#bbc9dc", "#7f9ebf", "#415b7e", "#263953"], icon: null },
  RARE: { colors: ["#f6b391", "#ca7651", "#894329", "#572515"], icon: Flame },
  EPIC: { colors: ["#f7dc97", "#d6a457", "#9b692e", "#583719"], icon: Waves },
  LEGENDARY: { colors: ["#d1f1f5", "#91b9cc", "#56829c", "#23475f"], icon: Snowflake },
  ARTIFACT: { colors: ["#ded1f6", "#a88bbb", "#6c558c", "#49355d"], icon: Zap },
} satisfies Record<CoinItem["rarity"], { colors: string[]; icon: typeof Bolt | null }>;

export function InteractiveCoin({ coin, effect }: { coin: CoinItem; effect?: VfxItem }) {
  const [rotation, setRotation] = useState({ x: 12, y: -24 });
  const [dragging, setDragging] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number; startX: number; startY: number; moved: boolean } | null>(null);
  const { colors: [light, medium, rim, ink], icon: Icon } = designs[coin.rarity];

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || pointer.current) return;
    pointer.current = { id: event.pointerId, x: rotation.x, y: rotation.y, startX: event.clientX, startY: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const active = pointer.current;
    if (!active || active.id !== event.pointerId) return;
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    if (Math.hypot(dx, dy) > 4) active.moved = true;
    if (!active.moved) return;
    setDragging(true);
    setRotation({ x: active.x - dy * 1.2, y: active.y + dx * 1.5 });
  }

  function finish(event: PointerEvent<HTMLButtonElement>) {
    const active = pointer.current;
    if (!active || active.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
    if (!active.moved && event.type === "pointerup") flip();
  }

  function flip() {
    setRotation((angle) => coin.model ? { ...angle, x: angle.x + 180 } : { ...angle, y: angle.y + 180 });
  }

  const style = {
    "--coin-light": light, "--coin-medium": medium, "--coin-rim": rim, "--coin-ink": ink,
    "--coin-x": `${rotation.x}deg`, "--coin-y": `${rotation.y}deg`, "--effect-color": effect?.color,
  } as CSSProperties;

  return (
    <button type="button" className="mc-coin-control" style={style} data-dragging={dragging} data-effect={effect?.category} data-model={Boolean(coin.model)}
      aria-label={`Повернуть монету ${coin.name}`} onPointerDown={start} onPointerMove={move} onPointerUp={finish}
      onPointerCancel={finish} onLostPointerCapture={finish}
      onClick={(event) => { if (event.detail === 0) flip(); }}
      onKeyDown={(event) => {
        const delta = event.key === "ArrowLeft" ? -36 : event.key === "ArrowRight" ? 36 : 0;
        if (delta) {
          event.preventDefault();
          setRotation((angle) => ({ ...angle, y: angle.y + delta }));
        }
      }}>
      {effect && <span className="mc-coin-aura" aria-hidden="true" />}
      {coin.model ? (
        <span className="mc-coin-render" data-ready={modelReady} aria-hidden="true">
          <Image src={coin.image} alt="" width={420} height={420} sizes="(max-width: 700px) 187px, 218px" />
          <CoinCanvas source={coin.model} rotation={rotation} onReady={setModelReady} />
        </span>
      ) : <span className="mc-coin-model" aria-hidden="true">
        {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((depth) => (
          <span key={depth} className="mc-coin-edge" style={{ transform: `translateZ(${depth}px)` }} />
        ))}
        <span className="mc-coin-face mc-coin-front">
          <span className="mc-coin-lettering">MIREACOIN</span>
          {Icon ? <Icon className="mc-coin-icon" strokeWidth={1.75} /> : <span className="mc-coin-m">M</span>}
          <span className="mc-coin-lettering">РТУ МИРЭА</span>
        </span>
        <span className="mc-coin-face mc-coin-back"><span className="mc-coin-lettering">КОЛЛЕКЦИЯ</span><span className="mc-coin-m">MC</span><span className="mc-coin-lettering">MIREACOIN</span></span>
      </span>}
    </button>
  );
}
