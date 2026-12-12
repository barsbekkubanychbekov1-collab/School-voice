import { STATUSES, TONES, statusOf } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }) {
  const meta = statusOf(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        TONES[meta.tone],
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {meta.label}
    </span>
  );
}

export function TagBadge({ children, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusTrack({ status }) {
  const index = Math.max(
    0,
    STATUSES.findIndex((item) => item.value === status),
  );
  const visible = STATUSES.slice(0, 6);
  return (
    <div className="flex items-center gap-1">
      {visible.map((item, i) => (
        <span
          key={item.value}
          title={item.label}
          className={cn("h-1.5 flex-1 rounded-full", i <= index ? "bg-primary" : "bg-border")}
        />
      ))}
    </div>
  );
}
