import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import { Heart, MessageCircle, ShieldCheck } from "lucide-react";
import { CommentsSection } from "@/components/feed/CommentsSection";
import { StatusBadge, StatusTrack, TagBadge } from "@/components/posts/Badges";
import { PROBLEM_CATEGORIES, SUGGESTION_CATEGORIES, VOICE_TOPICS, labelOf } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

function timeAgo(value) {
  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true, locale: ru });
  } catch {
    return "";
  }
}

function metaBadges(entry, kind) {
  if (kind === "suggestion") return labelOf(SUGGESTION_CATEGORIES, entry.category);
  if (kind === "problem") return labelOf(PROBLEM_CATEGORIES, entry.category);
  if (kind === "voice") return labelOf(VOICE_TOPICS, entry.topic);
  return "";
}

export function EntryCard({ entry, kind, liked, onLike, onCommented }) {
  const [openComments, setOpenComments] = useState(false);
  const text = kind === "voice" ? entry.message : entry.body;

  return (
    <article className="rise rounded-2xl border border-border/80 bg-card p-4 transition-shadow hover:shadow-[0_18px_40px_-34px_rgba(16,32,34,0.6)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary"
          >
            {(entry.author_name || "А").slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-medium text-foreground">
              {entry.author_name || (entry.anonymous ? "Анонимный голос" : "Ученик")}
            </p>
            <p className="text-[11px] text-muted-foreground">{timeAgo(entry.created_date)}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <TagBadge>{metaBadges(entry, kind)}</TagBadge>
          {entry.status && <StatusBadge status={entry.status} />}
        </div>
      </div>

      {entry.title && <h3 className="mt-3 text-[15px] font-semibold leading-snug text-foreground">{entry.title}</h3>}

      <p className="mt-1.5 whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/85">
        {text}
      </p>

      {entry.staff_reply && (
        <div className="mt-3 rounded-xl border border-primary/20 bg-primary/[0.06] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Ответ школы
          </p>
          <p className="mt-1 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">{entry.staff_reply}</p>
        </div>
      )}

      {kind === "problem" && entry.status && (
        <div className="mt-3">
          <StatusTrack status={entry.status} />
        </div>
      )}

      <div className="mt-3.5 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onLike}
          aria-label="Поддержать"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
            liked
              ? "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
              : "border-border bg-background text-muted-foreground hover:text-foreground",
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
          {entry.likes || 0}
        </button>
        <button
          type="button"
          onClick={() => setOpenComments((value) => !value)}
          aria-label="Комментарии"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          {entry.comments_count || 0}
        </button>
      </div>

      {openComments && (
        <CommentsSection
          targetType={kind}
          targetId={entry.id}
          onCountChange={() => {
            onCommented?.();
            setOpenComments(true);
          }}
        />
      )}
    </article>
  );
}

export default EntryCard;
