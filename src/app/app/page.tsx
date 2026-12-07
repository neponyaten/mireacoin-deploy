import { isPulseSyncEnabled } from "@/lib/integrations/attendance/sync-service";
import { getMireaConfig } from "@/lib/auth/mirea";
import { isPulseLocalEnabled } from "@/lib/auth/pulse-local-config";
import { PulseActions } from "./pulse-actions";
import { DashboardOverview } from "./dashboard-overview";

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ pulse?: string | string[] }>;
}) {
  const { pulse } = await searchParams;
  return (
    <main className="mc-shell">
      <DashboardOverview>
        <PulseActions configured={isPulseLocalEnabled() || Boolean(getMireaConfig())}
          syncEnabled={isPulseLocalEnabled() || isPulseSyncEnabled()} failed={pulse === "unavailable"} />
      </DashboardOverview>
    </main>
  );
}
