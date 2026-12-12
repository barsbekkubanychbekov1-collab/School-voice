import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BarChart3, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";

export function PollTeaser() {
  const { data: poll, isLoading } = useQuery({
    queryKey: ["home", "poll"],
    queryFn: async () => {
      const page = await base44.entities.Poll.filter({ status: "open" }, { sort: "-created_date", limit: 1 });
      return page.items?.[0] ?? null;
    },
  });

  const total = poll?.total_votes || 0;
  const options = Array.isArray(poll?.options) ? poll.options : [];

  return (
    <section className="mt-4 rounded-2xl border border-border/80 bg-card p-4">
      <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Опрос недели</p>

      {isLoading && <div className="mt-3 h-24 animate-pulse rounded-xl bg-secondary/60" />}

      {!isLoading && !poll && (
        <div className="mt-3 rounded-xl border border-dashed border-border px-4 py-6 text-center">
          <span className="mx-auto grid h-9 w-9 place-items-center rounded-xl bg-secondary text-muted-foreground">
            <BarChart3 className="h-4 w-4" />
          </span>
          <p className="mt-2 text-[13px] font-medium text-foreground">Опросов пока нет</p>
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
            Скоро здесь появится первый школьный вопрос.
          </p>
        </div>
      )}

      {poll && (
        <>
          <h2 className="mt-2 font-display text-xl leading-snug text-foreground">{poll.question}</h2>
          {poll.description && <p className="mt-1 text-[12px] text-muted-foreground">{poll.description}</p>}

          <div className="mt-4 space-y-3">
            {options.slice(0, 3).map((option) => {
              const percent = total ? Math.round(((option.votes || 0) / total) * 100) : 0;
              return (
                <div key={option.id}>
                  <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                    <span className="truncate text-foreground/85">{option.label}</span>
                    <span className="font-medium text-muted-foreground">{percent}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary/80 transition-all duration-500" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3">
            <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <Users className="h-3.5 w-3.5" /> {total} голосов
            </span>
            <Link to="/polls" className="group inline-flex items-center gap-1 text-[12.5px] font-medium text-primary">
              Пройти опрос
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}

export default PollTeaser;
