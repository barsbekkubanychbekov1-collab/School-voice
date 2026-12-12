import {
  BarChart3,
  Home,
  Lightbulb,
  MessageCircle,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserRound,
} from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Главная", icon: Home, exact: true },
  { to: "/suggestions", label: "Предложения", icon: Lightbulb },
  { to: "/problems", label: "Проблемы", icon: ShieldAlert },
  { to: "/voices", label: "Свободный голос", icon: MessageCircle },
  { to: "/polls", label: "Опросы", icon: BarChart3 },
];

export const STAFF_NAV_ITEMS = [
  { to: "/analytics", label: "Аналитика", icon: TrendingUp },
  { to: "/admin", label: "Панель администрации", icon: ShieldCheck },
];

export const FOOTER_NAV_ITEMS = [
  { to: "/profile", label: "Мой профиль", icon: UserRound },
  { to: "/rules", label: "Правила и приватность", icon: ScrollText },
];
