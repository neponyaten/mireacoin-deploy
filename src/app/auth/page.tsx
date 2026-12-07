import { StudioHeader } from "@/components/layout/StudioHeader";
import { isPulseSyncEnabled } from "@/lib/integrations/attendance/sync-service";
import { getMireaConfig, safeReturnTo } from "@/lib/auth/mirea";
import { isPulseLocalEnabled } from "@/lib/auth/pulse-local-config";
import Link from "next/link";
import { LocalLoginForm } from "./local-login-form";

const errors: Record<string, string> = {
  unavailable: "Вход через ЛКС МИРЭА временно недоступен. Попробуйте позже.",
  expired: "Срок действия запроса истёк. Начните вход заново.",
  failed: "Не удалось завершить вход через МИРЭА. Попробуйте ещё раз.",
  profile: "МИРЭА не передала данные, необходимые для входа. Проверьте профиль и подтверждение почты в ЛКС.",
  collision: "Аккаунт уже существует. Войдите в MireaCoin и подключите ЛКС из личного кабинета.",
  link: "Для подключения ЛКС войдите в существующий аккаунт MireaCoin с той же почтой.",
  blocked: "Доступ к этому аккаунту приостановлен.",
};

export default async function AuthPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[]; error?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeReturnTo(typeof params.next === "string" ? params.next : null);
  const message = typeof params.error === "string" && Object.hasOwn(errors, params.error) ? errors[params.error] : null;
  const configured = isPulseLocalEnabled() || Boolean(getMireaConfig());

  return (
    <div className="mc-home">
      <StudioHeader />
      <main className="mc-panel mc-auth-card">
        <div className="mc-page-heading"><h1>Вход в MireaCoin</h1></div>
        <p className="mb-6 text-sm mc-muted">
          Войдите через личный кабинет студента МИРЭА.
          {isPulseSyncEnabled() && " После входа загрузим баллы и посещаемость из Pulse."}
        </p>

        {message && <p role="alert" className="mc-alert">{message}</p>}

        {configured ? (
          <a href={`/api/auth/mirea?next=${encodeURIComponent(next)}`} className="mc-button mc-button-primary">
            Войти через ЛКС МИРЭА
          </a>
        ) : !message && <p className="text-sm mc-muted">Вход через ЛКС МИРЭА временно недоступен.</p>}

        <details open={next.startsWith("/admin") || params.error === "collision" || params.error === "link"}>
          <summary className="cursor-pointer text-sm">Войти с паролем MireaCoin</summary>
          <LocalLoginForm next={next} />
        </details>
        <Link href="/apply" className="mt-5 mc-text-link">Подать заявку на бета-тест</Link>
      </main>
    </div>
  );
}
