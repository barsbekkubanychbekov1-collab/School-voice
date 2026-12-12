import { Link, useRouterState } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { isStaff } from "@/lib/taxonomy";
import { FOOTER_NAV_ITEMS, NAV_ITEMS, STAFF_NAV_ITEMS } from "@/components/layout/nav";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Wordmark } from "@/components/layout/Wordmark";

function NavLink({ item, active }) {
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={cn(
        "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
        active
          ? "bg-card font-medium text-foreground shadow-[0_1px_2px_rgba(16,32,34,0.05)]"
          : "text-muted-foreground hover:bg-card/70 hover:text-foreground",
      )}
    >
      <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

export function SideNav() {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const staff = isStaff(user);

  const isActive = (item) => (item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col border-r border-border/70 bg-sidebar px-4 py-6 lg:flex">
      <div className="flex items-center justify-between gap-2 px-2">
        <Link to="/">
          <Wordmark />
        </Link>
        <NotificationBell />
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1 overflow-y-auto hide-scrollbar">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} item={item} active={isActive(item)} />
        ))}

        {staff && (
          <>
            <p className="mt-6 px-3 pb-1 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground/70">
              Для сотрудников
            </p>
            {STAFF_NAV_ITEMS.map((item) => (
              <NavLink key={item.to} item={item} active={isActive(item)} />
            ))}
          </>
        )}

        <div className="mt-auto flex flex-col gap-1 pt-6">
          {FOOTER_NAV_ITEMS.map((item) => (
            <NavLink key={item.to} item={item} active={isActive(item)} />
          ))}
        </div>
      </nav>

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-border/70 bg-card px-3 py-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
          {(user?.display_name || user?.full_name || user?.email || "У").slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-foreground">
            {user?.display_name || user?.full_name || "Ученик"}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {user?.role === "admin" ? "Администратор" : user?.staff_role === "moderator" ? "Модератор" : "Ученик"}
          </p>
        </div>
        <button
          type="button"
          onClick={logout}
          aria-label="Выйти"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}

export default SideNav;
