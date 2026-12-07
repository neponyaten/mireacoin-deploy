import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { StudioHeader } from "@/components/layout/StudioHeader";
import { CampusStories } from "@/components/landing/CampusStories";
import { getMireaConfig } from "@/lib/auth/mirea";
import { isPulseLocalEnabled } from "@/lib/auth/pulse-local-config";

export const dynamic = "force-dynamic";

export default function Home() {
  const available = isPulseLocalEnabled() || Boolean(getMireaConfig());
  return (
    <div className="mc-home">
      <StudioHeader />
      <main className="mc-shell mc-home-layout">
        <section className="mc-intro" aria-labelledby="home-title">
          <p className="mc-intro-label">Для студентов РТУ МИРЭА</p>
          <h1 id="home-title">Учись.<br />Собирай монеты.</h1>
          <p className="mc-intro-copy">Баллы из Pulse превращаются в MC. Пополняй свою коллекцию, выбирай эффект для монеты и сравнивай результаты с группой.</p>
          <div className="mc-intro-actions">
            {available ? (
              <a href="/api/auth/mirea" className="mc-button mc-button-primary">Войти через Pulse <ArrowUpRight size={18} aria-hidden="true" /></a>
            ) : <p className="mc-muted">Вход через МИРЭА появится после подключения университетского SSO.</p>}
            <Link href="/app" className="mc-text-link">Открыть кабинет</Link>
          </div>
        </section>
        <CampusStories />
      </main>
      <footer className="mc-shell mc-home-footer"><span>MireaCoin</span><span>Студенческий проект РТУ МИРЭА</span></footer>
    </div>
  );
}
