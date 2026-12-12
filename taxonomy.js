export const STATUSES = [
  { value: "new", label: "Новое", tone: "blue" },
  { value: "review", label: "На рассмотрении", tone: "yellow" },
  { value: "clarify", label: "Требуется уточнение", tone: "pink" },
  { value: "accepted", label: "Принято", tone: "purple" },
  { value: "in_progress", label: "В работе", tone: "yellow" },
  { value: "resolved", label: "Решено", tone: "green" },
  { value: "closed", label: "Закрыто", tone: "gray" },
];

export const SUGGESTION_CATEGORIES = [
  { value: "comfort", label: "Комфорт" },
  { value: "clubs", label: "Кружки" },
  { value: "events", label: "Мероприятия" },
  { value: "food", label: "Питание" },
  { value: "study", label: "Учёба" },
  { value: "technology", label: "Технологии" },
  { value: "other", label: "Другое" },
];

export const PROBLEM_CATEGORIES = [
  { value: "teachers", label: "Учителя и ученики" },
  { value: "students", label: "Отношения между учениками" },
  { value: "bullying", label: "Буллинг" },
  { value: "infrastructure", label: "Инфраструктура" },
  { value: "food", label: "Питание" },
  { value: "toilets", label: "Туалеты" },
  { value: "safety", label: "Безопасность" },
  { value: "workload", label: "Учебная нагрузка" },
  { value: "other", label: "Другое" },
];

export const VOICE_TOPICS = [
  { value: "like", label: "Что нравится" },
  { value: "annoy", label: "Что раздражает" },
  { value: "change", label: "Что изменить" },
  { value: "admin", label: "Администрации" },
  { value: "memory", label: "Запомнилось" },
];

export const TONES = {
  green: "bg-emerald-500/12 text-emerald-700 border-emerald-600/20 dark:text-emerald-300 dark:border-emerald-400/25",
  yellow: "bg-amber-500/12 text-amber-700 border-amber-600/20 dark:text-amber-300 dark:border-amber-400/25",
  red: "bg-rose-500/12 text-rose-700 border-rose-600/20 dark:text-rose-300 dark:border-rose-400/25",
  blue: "bg-sky-500/12 text-sky-700 border-sky-600/20 dark:text-sky-300 dark:border-sky-400/25",
  purple: "bg-violet-500/12 text-violet-700 border-violet-600/20 dark:text-violet-300 dark:border-violet-400/25",
  pink: "bg-pink-500/12 text-pink-700 border-pink-600/20 dark:text-pink-300 dark:border-pink-400/25",
  gray: "bg-muted text-muted-foreground border-border",
};

export function statusOf(value) {
  return STATUSES.find((item) => item.value === value) ?? STATUSES[0];
}

export function labelOf(list, value) {
  return list.find((item) => item.value === value)?.label ?? "Другое";
}

export function isStaff(user) {
  return !!user && (user.role === "admin" || user.staff_role === "moderator" || user.staff_role === "admin");
}

export function isAdmin(user) {
  return !!user && user.role === "admin";
}

export const SECTION_META = {
  suggestion: { title: "Предложения", entity: "Suggestion" },
  problem: { title: "Проблемы", entity: "Problem" },
  voice: { title: "Свободный голос", entity: "FreeVoice" },
};
