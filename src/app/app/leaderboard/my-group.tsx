"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { InitialsAvatar } from "@/components/ui/InitialsAvatar";
import { apiClient } from "@/lib/api/client";

export function MyGroup() {
  const [data, setData] = useState<Awaited<ReturnType<typeof apiClient.myGroup>> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const result = await apiClient.myGroup();
        if (mounted) {
          setData(result);
          setError(false);
        }
      } catch {
        if (mounted) setError(true);
      }
    };
    void load();
    const timer = setInterval(() => void load(), 10_000);
    return () => { mounted = false; clearInterval(timer); };
  }, []);

  if (!data) return <p className="px-4 py-5 text-sm text-slate-300">{error ? "Не удалось загрузить группу." : "Загружаем вашу группу…"}</p>;

  return (
    <section aria-labelledby="my-group-title">
      <div className="border-b border-slate-800 px-4 py-4">
        <h2 id="my-group-title" className="font-semibold text-cyan-100">{data.group || "Моя учебная группа"}</h2>
        {data.members.length > 0 && <p className="mt-1 text-xs text-slate-400">Синяя галочка отмечает тех, кто уже вошёл в MireaCoin.</p>}
        {!data.rosterAvailable && <p className="mt-2 text-sm text-slate-300">
          {data.group ? "Список группы из Pulse пока не загружен. " : "Загрузите учебную группу из Pulse. "}
          <Link href="/app" className="text-cyan-200 underline underline-offset-2">Обновить данные</Link>
        </p>}
      </div>
      <ul className="divide-y divide-slate-800">
        {data.members.map((member) => {
          const label = member.userId ? "Вошёл в MireaCoin" : "Ещё не вошёл в MireaCoin";
          const contents = (
            <>
              <InitialsAvatar userId={member.userId ?? member.id} displayName={member.fullName} size="sm" />
              <span className="min-w-0 flex-1 text-sm font-medium text-slate-100">{member.fullName}</span>
              <span className={member.userId ? "text-sky-400" : "text-slate-500"} title={label}>
                <Check className="size-5" aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </span>
            </>
          );
          return (
            <li key={member.id}>
              {member.userId ? (
                <Link href={`/users/${member.userId}`} className="flex items-center gap-3 px-4 py-3 transition hover:bg-slate-800/40">
                  {contents}
                </Link>
              ) : <div className="flex items-center gap-3 px-4 py-3">{contents}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
