"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { formatCoins } from "@/lib/utils/format";
import { useAppStore } from "@/store/useAppStore";

const labels = { POINTS: "Учебные баллы", ATTENDANCE: "Посещаемость", PURCHASE: "Покупка", BONUS: "Бонус" };

export default function HistoryPage() {
  const user = useAppStore((state) => state.user);
  const ledger = useAppStore((state) => state.ledger);
  const loadLedger = useAppStore((state) => state.loadLedger);
  const error = useAppStore((state) => state.error);

  useEffect(() => { void loadLedger(); }, [loadLedger]);
  if (!user) return null;

  return (
    <main className="mc-shell">
      <div className="mc-page-heading mc-row">
        <div><h1>История</h1><p>Начисления, покупки и текущий баланс.</p></div>
        <Link className="mc-text-link" href="/app"><ArrowLeft size={16} aria-hidden="true" /> В кабинет</Link>
      </div>
      {error && <p className="mc-alert" role="alert">{error}</p>}
      <section className="mc-panel mc-activity" aria-labelledby="ledger-heading">
        <header className="mc-row"><h2 id="ledger-heading">Операции</h2><span className="mc-muted">Баланс {formatCoins(user.balance)} MC</span></header>
        {ledger.length === 0 ? <p className="mc-muted">Операций пока нет.</p> : (
          <ul>
            {ledger.map((entry) => (
              <li key={entry.id} className="mc-row">
                <div><span>{entry.title}</span><p className="mc-muted">{new Date(entry.createdAt).toLocaleString("ru-RU")} · {labels[entry.type]}</p></div>
                <strong data-debit={entry.amount < 0}>{entry.amount > 0 ? "+" : ""}{formatCoins(entry.amount)} MC</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
