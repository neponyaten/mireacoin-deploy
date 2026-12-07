"use client";

import { ArrowRight, History, LibraryBig, Store } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { InteractiveCoin } from "@/components/dashboard/InteractiveCoin";
import { staticCatalog, useAppStore } from "@/store/useAppStore";
import { formatCoins } from "@/lib/utils/format";

export function DashboardOverview({ children }: { children: ReactNode }) {
  const user = useAppStore((state) => state.user);
  const ledger = useAppStore((state) => state.ledger);
  const loadLedger = useAppStore((state) => state.loadLedger);
  useEffect(() => { void loadLedger(); }, [loadLedger, user?.id]);
  if (!user) return null;
  const coin = staticCatalog.coins.find((item) => item.id === user.activeCoinId) ?? staticCatalog.coins[0];
  const effect = staticCatalog.vfx.find((item) => item.id === user.activeVfxId);

  return (
    <>
      <div className="mc-page-heading">
        <h1>Кабинет</h1>
        <p>{user.displayName || user.fullName}{user.group && <> · {user.group}</>}</p>
      </div>

      <div className="mc-dashboard">
        <section className="mc-panel mc-featured-coin" aria-labelledby="active-coin-title">
          <div className="mc-dotted-stage">
            <InteractiveCoin key={coin.id} coin={coin} effect={effect} />
          </div>
          <div className="mc-featured-caption">
            <div><div className="mc-label">Активная монета</div><h2 id="active-coin-title">{coin.name}</h2><p className="mc-muted">Перетащите монету, чтобы повернуть.</p></div>
            <Link href="/app/inventory" className="mc-button mc-button-soft" aria-label="Открыть коллекцию"><LibraryBig size={17} aria-hidden="true" /> Коллекция</Link>
          </div>
        </section>

        <div className="mc-dashboard-side">
          <section className="mc-panel mc-wallet" aria-label="Баланс">
            <p className="mc-label">Баланс</p>
            <p className="mc-wallet-amount">{formatCoins(user.balance)} <span>MC</span></p>
            <p className="mc-muted">MC начисляются за учебные баллы из Pulse.</p>
            <Link href="/app/shop" className="mc-button mc-button-primary"><Store size={17} aria-hidden="true" /> В магазин <ArrowRight size={17} aria-hidden="true" /></Link>
          </section>
          {children}
        </div>
      </div>

      <section className="mc-panel mc-activity" aria-labelledby="recent-entries">
        <header className="mc-row"><h2 id="recent-entries"><History size={19} aria-hidden="true" /> Последние операции</h2><Link href="/app/history" className="mc-text-link">Вся история <ArrowRight size={16} aria-hidden="true" /></Link></header>
        {ledger.length ? <ul>
          {ledger.slice(0, 5).map((entry) => (
            <li key={entry.id} className="mc-row"><span>{entry.title}</span><strong data-debit={entry.amount < 0}>{entry.amount > 0 ? "+" : ""}{formatCoins(entry.amount)} MC</strong></li>
          ))}
        </ul> : <p className="mc-muted">Здесь появятся начисления и покупки.</p>}
      </section>
    </>
  );
}
