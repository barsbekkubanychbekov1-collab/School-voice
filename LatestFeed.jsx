import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Heart, MessageSquare, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { StatusBadge, TagBadge } from "@/components/posts/Badges";
import { SUGGESTION_CATEGORIES, labelOf } from "@/lib/taxonomy";

export function LatestFeed() {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["home", "suggestions"],
    queryFn: async () => {
      const page = await base44.entities.Suggestion.filter(
        { published: true },
        { sort: "-created_date", limit: 3 },
      );
      return page.items ?? [];
    },
  });

  return (
    <section className="mt-4 rounded-2xl border border-border/80 bg-card">
      <div className="border-b border-border/70 px-4 py-3">
        <h2 className="text-[15px] font-medium text-foreground">Последние предложения</h2>
        <p className="text-[11.5px] text-muted-foreground">Что сейчас обсуждает школа</p>
      </div>

      {isLoading && (
        <div className="space-y-2 p-4">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-20 animate-pulse rounded-xl bg-secondary/60" />
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="px-4 py-8 text-center">
          <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-secondary text-muted-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="mt-2 text-[13px] font-medium text-foreground">Пока ни одной идеи</p>
          <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-muted-foreground">
            Стань первым, кто предложит улучшение — школа увидит его сразу.
          </p>
        </div>
      )}

      {items.length > 0 && (
        <ul className="divide-y divide-border/70">
          {items.map((item) => (
            <li key={item.id} className="px-4 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <TagBadge>{labelOf(SUGGESTION_CATEGORIES, item.category)}</TagBadge>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-2 text-[14px] font-medium leading-snug text-foreground">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">{item.body}</p>
              <div className="mt-2.5 flex items-center gap-4 text-[11.5px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="h-3.5 w-3.5" /> {item.likes || 0}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" /> {item.comments_count || 0}
                </span>
                <span className="ml-auto truncate">{item.author_name || "Анонимный голос"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Link
        to="/suggestions"
        className="group flex items-center justify-center gap-1.5 border-t border-border/70 px-4 py-3 text-[12.5px] font-medium text-primary"
      >
        Все предложения
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

export default LatestFeed;
