"use client";

import { useAppStore } from "@/store/useAppStore";

export function PulseActions({ configured, syncEnabled, failed }: {
  configured: boolean; syncEnabled: boolean; failed: boolean;
}) {
  const user = useAppStore((state) => state.user);
  const sync = useAppStore((state) => state.syncAttendance);
  const isBusy = useAppStore((state) => state.isBusy);
  const error = useAppStore((state) => state.error);

  if (!configured || !user || (user.mireaConnected && !syncEnabled)) return null;

  return (
    <div className="mc-panel space-y-2 p-4 text-sm">
      {failed && <p role="alert" className="mc-alert">Данные Pulse пока недоступны. Попробуйте обновить их позже.</p>}
      {user.pulseSyncedAt && <p className="mc-muted">Последнее обновление {new Date(user.pulseSyncedAt).toLocaleString("ru-RU")}</p>}
      {user.mireaConnected ? (
        <button type="button" onClick={() => void sync()} disabled={isBusy} className="mc-button mc-button-soft">
          {isBusy ? "Подключаем Pulse…" : "Обновить данные из Pulse"}
        </button>
      ) : (
        <a href="/api/auth/mirea?link=1" className="mc-button mc-button-soft">Подключить ЛКС МИРЭА</a>
      )}
      {error && <p role="alert" className="mc-alert">{error}</p>}
    </div>
  );
}
