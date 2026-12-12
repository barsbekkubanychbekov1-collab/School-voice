import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function StatsStrip() {
  const { data } = useQuery({
    queryKey: ["home", "stats"],
    queryFn: async () => {
      const [suggestions, resolved, problems, polls] = await Promise.all([
        base44.entities.Suggestion.count({ published: true }),
        base44.entities.Suggestion.count({ published: true, status: "resolved" }),
        base44.entities.Problem.count({ published: true }),
        base44.entities.Poll.list({ limit: 50 }),
      ]);
      const votes = (polls.items ?? []).reduce((sum, poll) => sum + (poll.total_votes || 0), 0);
      return { suggestions, resolved, problems, votes };
    },
  });

  const stats = [
    { label: "Предложений", value: data?.suggestions, hint: "от учеников" },
    { label: "Реализовано", value: data?.resolved, hint: "идей воплощено" },
    { label: "Обращений", value: data?.problems, hint: "в работе школы" },
    { label: "Голосов", value: data?.votes, hint: "в школьных опросах" },
  ];

  return (
    <section className="mt-4 overflow-hidden rounded-2xl border border-border/80 bg-card">
      <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Статистика изменений школы
        </p>
      </div>
      <div className="grid grid-cols-2 divide-x divide-y divide-border/70 sm:grid-cols-4 sm:divide-y-0">
        {stats.map((stat) => (
          <div key={stat.label} className="px-4 py-4">
            <p className="font-display text-2xl leading-none text-foreground">{stat.value ?? "—"}</p>
            <p className="mt-1.5 text-[12.5px] font-medium text-foreground/80">{stat.label}</p>
            <p className="text-[11px] text-muted-foreground">{stat.hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StatsStrip;
