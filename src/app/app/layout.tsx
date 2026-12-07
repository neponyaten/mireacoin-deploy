"use client";

import { AppNavigation } from "@/components/layout/AppNavigation";
import { ToastNotification } from "@/components/notifications/ToastNotification";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { useAppStore } from "@/store/useAppStore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const isSessionLoading = useAppStore((s) => s.isSessionLoading);
  const hydrateSession = useAppStore((s) => s.hydrateSession);

  useEffect(() => {
    hydrateSession();
  }, [hydrateSession]);

  useEffect(() => {
    if (!isSessionLoading && !user) {
      router.replace("/auth");
    }
  }, [isSessionLoading, user, router]);

  if (isSessionLoading) {
    return (
      <div className="mc-app"><StudioHeader /><p role="status" className="mc-shell mc-muted">Загружаем кабинет…</p></div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="mc-app">
      <StudioHeader balance={user.balance} />
      <div className="mc-app-content">{children}</div>
      <ToastNotification />
      <AppNavigation />
    </div>
  );
}
