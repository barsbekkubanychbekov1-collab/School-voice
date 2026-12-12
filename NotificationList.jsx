import { Link } from "@tanstack/react-router";
import { Lock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const TARGET_ROUTE = { suggestion: "/suggestions", problem: "/problems", confidential: "/problems" };

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function NotificationList({ items = [], onOpen }) {
  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const confidential = item.kind === "confidential_reply";
        const Icon = confidential ? Lock : ShieldCheck;
        return (
          <Link
            key={item.id}
            to={TARGET_ROUTE[item.target_type] ?? "/"}
            onClick={() => onOpen?.(item)}
            className={cn(
              "block rounded-2xl border bg-card p-4 transition-colors hover:border-primary/25",
              item.read ? "border-border/80" : "border-primary/30 bg-primary/[0.04]",
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                  confidential ? "bg-accent/12 text-accent" : "bg-primary/12 text-primary",
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-medium leading-snug text-foreground">{item.title}</p>
                  {!item.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />}
                </div>
                {item.entry_title && (
                  <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">«{item.entry_title}»</p>
                )}
                <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">{item.body}</p>
                <p className="mt-1.5 text-[11px] text-muted-foreground">{formatDate(item.created_date)}</p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default NotificationList;
