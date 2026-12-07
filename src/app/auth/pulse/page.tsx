import { notFound } from "next/navigation";
import Link from "next/link";
import { cookies } from "next/headers";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { safeReturnTo } from "@/lib/auth/mirea";
import { isPulseLocalEnabled, PULSE_LAUNCH_COOKIE } from "@/lib/auth/pulse-local-config";
import { PulseLoginForm } from "./pulse-login-form";

export default async function PulseLoginPage({ searchParams }: {
  searchParams: Promise<{ next?: string | string[]; link?: string | string[]; sync?: string | string[]; account?: string | string[] }>;
}) {
  if (!isPulseLocalEnabled()) notFound();
  const params = await searchParams;
  const next = safeReturnTo(typeof params.next === "string" ? params.next : null);
  const sync = params.sync === "1";
  const switchAccount = params.account === "new";
  const autoStart = (await cookies()).get(PULSE_LAUNCH_COOKIE)?.value === "1";

  return (
    <div className="mc-home">
      <StudioHeader />
      <main className="mc-panel mc-auth-card">
        <div className="mc-page-heading"><h1>{sync ? "Обновление данных Pulse" : "Вход через Pulse"}</h1></div>
        <p className="mb-6 text-sm mc-muted">
          Сервис откроет Pulse в отдельном окне Chrome. Введите пароль и подтвердите вход там, если МИРЭА попросит.
        </p>
        <PulseLoginForm next={next} link={params.link === "1"} sync={sync} switchAccount={switchAccount} autoStart={autoStart} />
        {!sync && !switchAccount && params.link !== "1" && (
          <Link href={`/auth/pulse?account=new&next=${encodeURIComponent(next)}`} className="mt-4 mc-text-link">
            Войти под другим аккаунтом
          </Link>
        )}
      </main>
    </div>
  );
}
