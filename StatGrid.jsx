export function StatGrid({ totals }) {
  const items = [
    { label: "Предложений", value: totals.suggestions, hint: "опубликовано" },
    { label: "Реализовано", value: totals.resolved, hint: "идей воплощено" },
    { label: "Удовлетворённость", value: `${totals.satisfaction}%`, hint: "доля решённых" },
    { label: "Обращений", value: totals.problems, hint: "в общей ленте" },
    { label: "Конфиденциальных", value: totals.confidential, hint: "только для админа" },
    { label: "Голосов в опросах", value: totals.votes, hint: `${totals.polls} опросов` },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-border/80 bg-card p-4">
          <p className="font-display text-2xl leading-none text-foreground">{item.value}</p>
          <p className="mt-1.5 text-[12.5px] font-medium text-foreground/80">{item.label}</p>
          <p className="text-[11px] text-muted-foreground">{item.hint}</p>
        </div>
      ))}
    </div>
  );
}

export default StatGrid;
