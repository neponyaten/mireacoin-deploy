import { Bell, Coins } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { formatCoins } from "@/lib/utils/format";

export function StudioHeader({ balance }: { balance?: number }) {
  return (
    <header className="mc-header">
      <div className="mc-header-inner">
        <Link href={balance === undefined ? "/" : "/app"} className="mc-brand" aria-label="MireaCoin">
          <Image src="/brand/mireacoin-mark.svg" alt="" width={38} height={38} className="mc-brand-mark" loading="eager" />
          <span>Mirea<span className="mc-brand-name-accent">Coin</span></span>
        </Link>
        <div className="mc-header-actions">
          {balance !== undefined && <Link href="/app/history" className="mc-balance-pill" aria-label={`Баланс ${formatCoins(balance)} MC, открыть историю`}><Coins size={16} aria-hidden="true" /> {formatCoins(balance)} MC</Link>}
          {balance !== undefined && <Link href="/app/notifications" className="mc-header-icon" aria-label="Уведомления" title="Уведомления"><Bell size={17} aria-hidden="true" /></Link>}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
