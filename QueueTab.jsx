import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Lock, ShieldAlert } from "lucide-react";
import { StatusControl } from "@/components/admin/StatusControl";
import { StatusBadge, TagBadge } from "@/components/posts/Badges";
import { PROBLEM_CATEGORIES, labelOf } from "@/lib/taxonomy";
import { listStaffQueue } from "@/lib/server-fns";

const ENTITY_TITLE = {
  Suggestion: "Предложение",
  Problem: "Обращение",
  FreeVoice: "Свободный голос",
};

export function QueueTab() {
  const load = useServerFn(listStaffQueue);
  const { data, isLoading, refetch } = useQuery({ queryKey: ["staff-queue"], queryFn: () => load() });

  if (isLoading) return <div className="h-40 animate-pulse rounded-2xl border border-border/70 bg-card" />;

  const reports = data?.reports ?? [];
  const hidden = data?.hidden ?? [];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="flex items-center gap-2 text-[14px] font-medium text-foreground">
          <Lock className="h-4 w-4 text-accent" /> Конфиденциальные обращения
        </h2>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {data?.isAdmin
            ? "Эти обращения не публикуются. Автор в карточке не раскрывается."
            : "Содержание конфиденциальных обращений доступно только администратору школы."}
        </p>

        {data?.isAdmin && reports.length === 0 && (
          <p className="mt-3 rounded-xl border border-dashed border-border bg-card/60 px-4 py-6 text-center text-[12.5px] text-muted-foreground">
            Новых конфиденциальных обращений нет.
          </p>
        )}

        <div className="mt-3 space-y-3">
          {data?.isAdmin &&
            reports.map((report) => (
              <article key={report.id} className="rounded-2xl border border-border/80 bg-card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <TagBadge>{labelOf(PROBLEM_CATEGORIES, report.category)}</TagBadge>
                  <StatusBadge status={report.status} />
                  {report.urgency === "urgent" && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/25 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                      <AlertTriangle className="h-3 w-3" /> Срочно
                    </span>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground/85">
                  {report.description}
                </p>
                {report.contact && (
                  <p className="mt-2 text-[11.5px] text-muted-foreground">Связь: {report.contact}</p>
                )}
                <StatusControl
                  entity="ConfidentialReport"
                  id={report.id}
                  status={report.status}
                  reply={report.staff_reply}
                  onDone={refetch}
                />
              </article>
            ))}
        </div>
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-[14px] font-medium text-foreground">
          <ShieldAlert className="h-4 w-4 text-accent" /> Скрытые публикации
        </h2>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Сообщения, которые фильтр отправил на проверку. Они не видны в общей ленте.
        </p>

        {hidden.length === 0 && (
          <p className="mt-3 rounded-xl border border-dashed border-border bg-card/60 px-4 py-6 text-center text-[12.5px] text-muted-foreground">
            Очередь проверки пуста.
          </p>
        )}

        <div className="mt-3 space-y-3">
          {hidden.map((item) => (
            <article key={`${item._entity}-${item.id}`} className="rounded-2xl border border-border/80 bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <TagBadge>{ENTITY_TITLE[item._entity] ?? item._entity}</TagBadge>
                {item.category && <TagBadge>{labelOf(PROBLEM_CATEGORIES, item.category)}</TagBadge>}
              </div>
              {item.title && <p className="mt-2 text-[14px] font-medium text-foreground">{item.title}</p>}
              <p className="mt-1 line-clamp-4 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">
                {item.body || item.message}
              </p>
              <StatusControl
                entity={item._entity}
                id={item.id}
                status={item.status || "review"}
                reply={item.staff_reply}
                published={item.published}
                publishAction
                onDone={refetch}
              />
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default QueueTab;
