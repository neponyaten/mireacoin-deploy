"use client";

import { useCallback, useEffect, useState } from "react";
import { NeonButton } from "@/components/ui/NeonButton";

export function PulseLoginForm({ next, link, sync, switchAccount, autoStart }: {
  next: string; link: boolean; sync: boolean; switchAccount: boolean; autoStart: boolean;
}) {
  const [waiting, setWaiting] = useState(autoStart);
  const [error, setError] = useState<string | null>(null);

  const openPulse = useCallback(async () => {
    setWaiting(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/pulse-local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ next, link, sync, switchAccount }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      window.location.assign(result.returnTo);
    } catch (error) {
      setWaiting(false);
      setError(error instanceof Error ? error.message : "Не удалось завершить вход через Pulse.");
    }
  }, [next, link, sync, switchAccount]);

  useEffect(() => {
    if (!autoStart) return;
    const timer = setTimeout(() => void openPulse(), 0);
    return () => clearTimeout(timer);
  }, [autoStart, openPulse]);

  return (
    <>
      <NeonButton type="button" onClick={() => void openPulse()} disabled={waiting} className="w-full">
        {waiting ? "Ожидаем данные из Pulse…" : "Открыть Pulse"}
      </NeonButton>
      {error && <p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}
    </>
  );
}
