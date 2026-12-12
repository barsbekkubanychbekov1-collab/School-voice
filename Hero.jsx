import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart, Lightbulb, MessageCircle, ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const PRIMARY_ACTION = {
  to: "/suggestions",
  label: "Высказать мнение",
  icon: MessageCircle,
};

const SECONDARY_ACTION = {
  to: "/problems",
  label: "Сообщить о проблеме",
  icon: ShieldAlert,
};

function firstName(user) {
  const source = user?.full_name?.trim() || user?.email?.split("@")[0] || "";
  return source ? source.split(/\s+/)[0] : "";
}

export function Hero() {
  const { user } = useAuth();
  const name = firstName(user);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-card px-5 py-8 sm:px-9 sm:py-11">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="relative max-w-2xl">
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.24em] text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Твой голос меняет школу
        </p>

        <h1 className="mt-4 font-display text-[2rem] leading-[1.08] tracking-tight text-foreground sm:text-[3.1rem]">
          {name ? `${name}, ` : ""}школа слушает.
          <span className="block text-muted-foreground">Скажи, что важно именно тебе.</span>
        </h1>

        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
          Идеи, проблемы, добрые слова и честные мысли. Всё проверяется на безопасность до публикации, а серьёзные
          обращения видит только ответственный взрослый.
        </p>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to={PRIMARY_ACTION.to}
            search={{ compose: 1 }}
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5"
          >
            <PRIMARY_ACTION.icon className="h-4 w-4" />
            {PRIMARY_ACTION.label}
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <Link
            to={SECONDARY_ACTION.to}
            search={{ compose: 1 }}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
          >
            <SECONDARY_ACTION.icon className="h-4 w-4 text-accent" />
            {SECONDARY_ACTION.label}
          </Link>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" /> Модерация до публикации
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5" /> Конфиденциальные обращения
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5" /> Без рейтингов и травли
          </span>
        </div>
      </div>
    </section>
  );
}

export default Hero;
