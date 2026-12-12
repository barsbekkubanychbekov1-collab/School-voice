import { cn } from "@/lib/utils";

export function Wordmark({ compact = false, className }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="relative grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M12 3.5 4.5 7v5.2c0 4 3.1 6.9 7.5 8.3 4.4-1.4 7.5-4.3 7.5-8.3V7L12 3.5Z" strokeLinejoin="round" />
          <path d="M9 11.6v2.6M12 9.6v4.6M15 11.6v2.6" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-[13px] font-semibold uppercase tracking-[0.22em] text-foreground">School</span>
        <span className="block text-[13px] font-semibold uppercase tracking-[0.34em] text-muted-foreground">Voice</span>
      </span>
      {!compact && (
        <span className="ml-1 hidden rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground xl:inline">
          Школа
        </span>
      )}
    </div>
  );
}

export default Wordmark;
