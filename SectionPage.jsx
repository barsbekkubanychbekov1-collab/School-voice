import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpDown, Plus, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EntryCard } from "@/components/feed/EntryCard";
import { EntryComposer } from "@/components/feed/EntryComposer";
import { useFeed, useMyReactions } from "@/hooks/useFeed";
import { toggleLike } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

export function SectionPage({
  kind,
  entity,
  title,
  subtitle,
  icon: Icon,
  categories,
  autoOpen = false,
  emptyTitle,
  emptyHint,
  secondary,
}) {
  const queryClient = useQueryClient();
  const like = useServerFn(toggleLike);
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("new");
  const [composerOpen, setComposerOpen] = useState(autoOpen);
  const [secondaryOpen, setSecondaryOpen] = useState(false);

  const { data: entries = [], isLoading } = useFeed(entity, { category, sort });
  const { data: myReactions } = useMyReactions(kind);

  useEffect(() => {
    if (autoOpen) setComposerOpen(true);
  }, [autoOpen]);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["feed", entity] });
    queryClient.invalidateQueries({ queryKey: ["home"] });
    queryClient.invalidateQueries({ queryKey: ["my-confidential"] });
  };

  const handleLike = async (entry) => {
    try {
      const result = await like({ data: { targetType: kind, targetId: entry.id } });
      queryClient.setQueryData(["feed", entity, category, sort], (current) =>
        (current ?? []).map((item) => (item.id === entry.id ? { ...item, likes: result.likes } : item)),
      );
      queryClient.invalidateQueries({ queryKey: ["reactions", kind] });
      queryClient.invalidateQueries({ queryKey: ["feed", entity] });
    } catch (error) {
      toast.error(error?.message || "Не удалось поставить отметку");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {Icon && (
            <span className="mt-0.5 grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div>
            <h1 className="font-display text-[26px] leading-tight text-foreground sm:text-[30px]">{title}</h1>
            <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {secondary && (
            <Button variant="outline" className="gap-2 rounded-full" onClick={() => setSecondaryOpen(true)}>
              {secondary.icon && <secondary.icon className="h-4 w-4" />}
              {secondary.label}
            </Button>
          )}
          <Button className="gap-2 rounded-full" onClick={() => setComposerOpen(true)}>
            <Plus className="h-4 w-4" />
            {secondary ? "В общую ленту" : "Создать"}
          </Button>
        </div>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-1.5">
        {categories && (
          <>
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                category === "all"
                  ? "border-primary/30 bg-primary/10 font-medium text-primary"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              Все
            </button>
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setCategory(item.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
                  category === item.value
                    ? "border-primary/30 bg-primary/10 font-medium text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </button>
            ))}
          </>
        )}
        <button
          type="button"
          onClick={() => setSort((value) => (value === "new" ? "popular" : "new"))}
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowUpDown className="h-3.5 w-3.5" />
          {sort === "new" ? "Сначала новые" : "Сначала популярные"}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {isLoading &&
          [0, 1, 2].map((index) => (
            <div key={index} className="h-32 animate-pulse rounded-2xl border border-border/70 bg-card" />
          ))}

        {!isLoading && entries.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card/60 px-5 py-12 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-muted-foreground">
              <Sparkles className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[14px] font-medium text-foreground">{emptyTitle}</p>
            <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-muted-foreground">{emptyHint}</p>
            <Button className="mt-4 rounded-full" onClick={() => setComposerOpen(true)}>
              Написать первым
            </Button>
          </div>
        )}

        {entries.map((entry) => (
          <EntryCard
            key={entry.id}
            entry={entry}
            kind={kind}
            liked={myReactions?.has(entry.id)}
            onLike={() => handleLike(entry)}
            onCommented={refresh}
          />
        ))}
      </div>

      <EntryComposer kind={kind} open={composerOpen} onOpenChange={setComposerOpen} onDone={refresh} />
      {secondary && (
        <EntryComposer kind={secondary.kind} open={secondaryOpen} onOpenChange={setSecondaryOpen} onDone={refresh} />
      )}
    </div>
  );
}

export default SectionPage;
