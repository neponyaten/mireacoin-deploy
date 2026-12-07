"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { InteractiveCoin } from "@/components/dashboard/InteractiveCoin";
import { EffectPreview, rarityNames } from "@/components/dashboard/EffectPreview";
import { formatCoins } from "@/lib/utils/format";
import { STARTER_COIN_ID } from "@/lib/market/catalog";
import { staticCatalog, useAppStore } from "@/store/useAppStore";

const tabs = [{ id: "COIN", label: "Монеты" }, { id: "VFX", label: "Эффекты" }] as const;

export default function ShopPage() {
  const user = useAppStore((state) => state.user);
  const marketItems = useAppStore((state) => state.marketItems);
  const loadMarket = useAppStore((state) => state.loadMarket);
  const purchase = useAppStore((state) => state.purchaseItem);
  const isBusy = useAppStore((state) => state.isBusy);
  const error = useAppStore((state) => state.error);
  const [tab, setTab] = useState<"COIN" | "VFX">("COIN");
  const [purchasedName, setPurchasedName] = useState("");

  useEffect(() => { void loadMarket(); }, [loadMarket]);
  if (!user) return null;
  const owned = new Set(tab === "COIN" ? user.ownedCoinIds : user.ownedVfxIds);
  const catalog = tab === "COIN" ? staticCatalog.coins : staticCatalog.vfx;

  return (
    <main className="mc-shell">
      <div className="mc-page-heading mc-row">
        <div><h1>Магазин</h1><p>Монеты и эффекты за MC.</p></div>
        <Link href="/app/inventory" className="mc-text-link">Моя коллекция <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>

      <div className="mc-filter" role="group" aria-label="Категории магазина">
        {tabs.map(({ id, label }) => <button key={id} type="button" aria-pressed={id === tab} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      {error && <p className="mc-alert" role="alert">{error}</p>}
      {purchasedName && <p className="mc-confirmation" role="status"><Check size={17} aria-hidden="true" /> {purchasedName} теперь в коллекции.</p>}
      {!marketItems.length && !error && <p className="mc-muted" role="status">Загружаем магазин…</p>}
      <div className="mc-item-grid">
        {marketItems.filter((item) => item.category === tab).map((item) => {
          const product = catalog.find((entry) => entry.id === item.itemId);
          if (!product) return null;
          const isOwned = owned.has(product.id);
          const canAfford = user.balance >= item.price;

          return (
            <article className="mc-panel mc-item" key={item.id}>
              <div className="mc-item-stage mc-dotted-stage">
                {"image" in product ? <InteractiveCoin coin={product} /> : <EffectPreview effect={product} />}
              </div>
              <div className="mc-item-info">
                <p className="mc-label">{product.id === STARTER_COIN_ID ? "Стартовая монета" : rarityNames[product.rarity]}</p>
                <h2>{product.name}</h2>
                {isOwned ? <Link className="mc-button mc-button-soft" href="/app/inventory"><Check size={16} aria-hidden="true" /> В коллекции</Link> : (
                  <button type="button" className="mc-button mc-button-primary" disabled={!canAfford || isBusy}
                    aria-label={"Купить " + product.name + " за " + formatCoins(item.price) + " MC"}
                    onClick={() => {
                      setPurchasedName("");
                      void purchase(item.id).then(() => setPurchasedName(product.name)).catch(() => undefined);
                    }}>
                    {canAfford ? "Купить за " : "Нужно "}{formatCoins(item.price)} MC
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
