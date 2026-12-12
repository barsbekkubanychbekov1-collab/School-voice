import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

const TILES = [
  { key: "suggestion", label: "Предложения", to: "/suggestions" },
  { key: "problem", label: "Проблемы", to: "/problems" },
  { key: "voice", label: "Свободный голос", to: "/voices" },
];

export function ProfileStats({ counts = {}, confidential = 0 }) {
  return (
    <section className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {TILES.map((tile) => (
        <Link
          key={tile.key}
          to={tile.to}
          className="rounded-2xl border border-border/80 bg-card p-4 transition-colors hover:border-primary/25"
        >
          <p className="font-display text-2xl leading-none text-foreground">{counts[tile.key] ?? 0}</p>
          <p className="mt-1.5 text-[11.5px] leading-snug text-muted-foreground">{tile.label}</p>
        </Link>
      ))}
      {confidential > 0 && (
        <div className="col-span-2 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card p-4 sm:col-span-4">
          <Lock className="h-4 w-4 shrink-0 text-accent" />
          <p className="text-[12px] leading-snug text-muted-foreground">
            Конфиденциальных обращений: <span className="font-medium text-foreground">{confidential}</span>. Они не
            публикуются в ленте — их видит только администрация.
          </p>
        </div>
      )}
    </section>
  );
}

export default ProfileStats;
