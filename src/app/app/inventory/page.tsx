"use client";

import { Check, Store } from "lucide-react";
import Link from "next/link";
import { InteractiveCoin } from "@/components/dashboard/InteractiveCoin";
import { EffectPreview, rarityNames } from "@/components/dashboard/EffectPreview";
import { staticCatalog, useAppStore } from "@/store/useAppStore";

export default function InventoryPage() {
  const user = useAppStore((state) => state.user);
  const selectCoin = useAppStore((state) => state.setActiveCoin);
  const selectEffect = useAppStore((state) => state.setActiveVfx);
  const isBusy = useAppStore((state) => state.isBusy);
  const error = useAppStore((state) => state.error);

  if (!user) return null;
  const coins = staticCatalog.coins.filter((coin) => user.ownedCoinIds.includes(coin.id));
  const effects = staticCatalog.vfx.filter((effect) => user.ownedVfxIds.includes(effect.id));
  const activeEffect = effects.find((effect) => effect.id === user.activeVfxId);

  return (
    <main className="mc-shell">
      <div className="mc-page-heading mc-row">
        <div><h1>Коллекция</h1><p>{coins.length} из {staticCatalog.coins.length} монет · {effects.length} из {staticCatalog.vfx.length} эффектов</p></div>
        <Link href="/app/shop" className="mc-button mc-button-soft"><Store size={16} aria-hidden="true" /> В магазин</Link>
      </div>

      {error && <p className="mc-alert" role="alert">{error}</p>}
      <section className="mc-collection-section" aria-labelledby="collection-coins">
        <h2 id="collection-coins">Монеты</h2>
        <div className="mc-item-grid">
          {coins.map((coin) => {
            const active = coin.id === user.activeCoinId;
            return (
              <article className="mc-panel mc-item" key={coin.id}>
                <div className="mc-item-stage mc-dotted-stage"><InteractiveCoin coin={coin} effect={active ? activeEffect : undefined} /></div>
                <div className="mc-item-info">
                  <p className="mc-label">{rarityNames[coin.rarity]}</p><h3>{coin.name}</h3>
                  {active ? <span className="mc-button mc-button-soft"><Check size={16} aria-hidden="true" /> Активна</span> : (
                    <button type="button" className="mc-button mc-button-primary" disabled={isBusy}
                      aria-label={"Выбрать монету " + coin.name} onClick={() => void selectCoin(coin.id).catch(() => undefined)}>Выбрать монету</button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mc-collection-section" aria-labelledby="collection-effects">
        <h2 id="collection-effects">Эффекты</h2>
        {effects.length === 0 ? <p className="mc-panel mc-empty">Здесь появятся эффекты, купленные в магазине.</p> : (
          <div className="mc-item-grid">
            {effects.map((effect) => {
              const active = effect.id === user.activeVfxId;
              return (
                <article className="mc-panel mc-item" key={effect.id}>
                  <div className="mc-item-stage mc-dotted-stage"><EffectPreview effect={effect} /></div>
                  <div className="mc-item-info">
                    <p className="mc-label">{rarityNames[effect.rarity]}</p><h3>{effect.name}</h3>
                    <button type="button" className={active ? "mc-button mc-button-soft" : "mc-button mc-button-primary"} disabled={isBusy}
                      aria-label={(active ? "Снять эффект " : "Выбрать эффект ") + effect.name}
                      onClick={() => void selectEffect(active ? null : effect.id).catch(() => undefined)}>{active ? "Снять эффект" : "Выбрать эффект"}</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
