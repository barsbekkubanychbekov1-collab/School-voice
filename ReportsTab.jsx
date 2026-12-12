import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { StatusControl } from "@/components/admin/StatusControl";
import { StatusBadge, TagBadge } from "@/components/posts/Badges";
import { PROBLEM_CATEGORIES, labelOf } from "@/lib/taxonomy";

export function ReportsTab() {
  const { data: problems = [], isLoading, refetch } = useQuery({
    queryKey: ["admin-problems"],
    queryFn: async () => {
      const page = await base44.entities.Problem.filter({}, { sort: "-created_date", limit: 50 });
      return page.items ?? [];
    },
  });

  if (isLoading) return <div className="h-40 animate-pulse rounded-2xl border border-border/70 bg-card" />;

  if (problems.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-[12.5px] text-muted-foreground">
        Обращений пока нет.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {problems.map((problem) => (
        <article key={problem.id} className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <TagBadge>{labelOf(PROBLEM_CATEGORIES, problem.category)}</TagBadge>
            <StatusBadge status={problem.status} />
            <span className="ml-auto text-[11px] text-muted-foreground">
              {problem.author_name || "Анонимный голос"}
            </span>
          </div>
          <p className="mt-2 text-[14px] font-medium text-foreground">{problem.title}</p>
          <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">{problem.body}</p>
          <StatusControl
            entity="Problem"
            id={problem.id}
            status={problem.status}
            reply={problem.staff_reply}
            published={problem.published}
            publishAction
            onDone={refetch}
          />
        </article>
      ))}
    </div>
  );
}

export default ReportsTab;
