import { Check, Lock, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export function PollCard({ poll, myOptionId, onVote, disabled }) {
  const options = Array.isArray(poll.options) ? poll.options : [];
  const total = poll.total_votes || 0;
  const voted = !!myOptionId;
  const closed = poll.status === "closed";
  const showResults = voted || closed;

  return (
    <article className="rise rounded-2xl border border-border/80 bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-[15px] font-semibold leading-snug text-foreground">{poll.question}</h3>
          {poll.description && <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{poll.description}</p>}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
            closed
              ? "border-border bg-muted text-muted-foreground"
              : "border-emerald-600/20 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
          )}
        >
          {closed ? "Завершён" : "Открыт"}
        </span>
      </div>

      <div className="mt-4 space-y-2">
        {options.map((option) => {
          const percent = total ? Math.round(((option.votes || 0) / total) * 100) : 0;
          const isMine = myOptionId === option.id;

          if (!showResults) {
            return (
              <button
                key={option.id}
                type="button"
                disabled={disabled}
                onClick={() => onVote(poll, option.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-[13px] transition-colors hover:border-primary/40 hover:bg-secondary/50 disabled:opacity-60"
              >
                <span className="text-foreground/90">{option.label}</span>
                <span className="text-[11px] text-muted-foreground">Выбрать</span>
              </button>
            );
          }

          return (
            <div key={option.id} className="relative overflow-hidden rounded-xl border border-border bg-background px-3.5 py-2.5">
              <div
                className={cn("absolute inset-y-0 left-0 transition-all duration-500", isMine ? "bg-primary/15" : "bg-secondary")}
                style={{ width: `${percent}%` }}
              />
              <div className="relative flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-[13px] text-foreground/90">
                  {isMine && <Check className="h-3.5 w-3.5 text-primary" />}
                  {option.label}
                </span>
                <span className="text-[12px] font-medium text-muted-foreground">{percent}%</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" /> {total} голосов
        </span>
        {voted && <span className="inline-flex items-center gap-1.5 text-primary"><Lock className="h-3 w-3" /> твой голос учтён</span>}
        {!voted && closed && <span>голосование завершено</span>}
      </div>
    </article>
  );
}

export default PollCard;
