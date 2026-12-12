import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { listStaffQueue } from "@/lib/server-fns";

const ACTION_LABEL = {
  status_change: "Смена статуса",
  poll_created: "Создан опрос",
  role_change: "Изменена роль",
};

export function LogTab() {
  const load = useServerFn(listStaffQueue);
  const { data, isLoading } = useQuery({ queryKey: ["staff-queue"], queryFn: () => load() });
  const logs = data?.logs ?? [];

  if (isLoading) return <div className="h-40 animate-pulse rounded-2xl border border-border/70 bg-card" />;

  if (logs.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-[12.5px] text-muted-foreground">
        Действий модераторов пока не было.
      </p>
    );
  }

  return (
    <ol className="space-y-2">
      {logs.map((log) => (
        <li key={log.id} className="rounded-xl border border-border/80 bg-card px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[12.5px] font-medium text-foreground">{ACTION_LABEL[log.action] || log.action}</p>
            <p className="text-[11px] text-muted-foreground">
              {(() => {
                try {
                  return format(new Date(log.created_date), "d MMM, HH:mm", { locale: ru });
                } catch {
                  return "";
                }
              })()}
            </p>
          </div>
          <p className="mt-0.5 text-[11.5px] text-muted-foreground">
            {log.actor_name || "Сотрудник"}
            {log.target_type ? ` · ${log.target_type}` : ""}
            {log.note ? ` · ${log.note}` : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}

export default LogTab;
