import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BarChart3, Lightbulb, MessageCircle, ShieldAlert } from "lucide-react";

const ACTIONS = [
  {
    to: "/suggestions",
    title: "Предложить улучшение",
    hint: "Чего не хватает школе",
    icon: Lightbulb,
    tint: "bg-amber-500/12 text-amber-700 dark:text-amber-300",
  },
  {
    to: "/problems",
    title: "Сообщить о проблеме",
    hint: "Анонимно и по делу",
    icon: ShieldAlert,
    tint: "bg-rose-500/12 text-rose-700 dark:text-rose-300",
  },
  {
    to: "/voices",
    title: "Свободный голос",
    hint: "Мысли вслух",
    icon: MessageCircle,
    tint: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  },
  {
    to: "/polls",
    title: "Пройти опрос",
    hint: "Скажи, что думаешь",
    icon: BarChart3,
    tint: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
  },
];

export function QuickActions() {
  return (
    <section className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {ACTIONS.map((action, index) => {
        const Icon = action.icon;
        return (
          <Link
            key={action.to}
            to={action.to}
            search={action.to === "/polls" ? undefined : { compose: 1 }}
            style={{ animationDelay: `${index * 45}ms` }}
            className="rise group relative flex flex-col justify-between gap-6 rounded-2xl border border-border/80 bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-[0_18px_40px_-30px_rgba(16,32,34,0.55)]"
          >
            <div className="flex items-start justify-between">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${action.tint}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
            </div>
            <div>
              <p className="text-[13px] font-medium leading-snug text-foreground">{action.title}</p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">{action.hint}</p>
            </div>
          </Link>
        );
      })}
    </section>
  );
}

export default QuickActions;
