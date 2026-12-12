import { Link } from "@tanstack/react-router";
import { ArrowRight, UserRound } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

export function NamePrompt() {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth || !user || user.display_name) return null;

  return (
    <Link
      to="/profile"
      className="mt-4 flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/[0.06] p-4 transition-colors hover:border-primary/35"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
        <UserRound className="h-[18px] w-[18px]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-foreground">Выбери имя или ник</span>
        <span className="mt-0.5 block text-[11.5px] leading-snug text-muted-foreground">
          Так тебя будут видеть другие ученики, когда ты пишешь не анонимно.
        </span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
    </Link>
  );
}

export default NamePrompt;
