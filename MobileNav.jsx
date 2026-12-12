import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";
import { isStaff } from "@/lib/taxonomy";
import { FOOTER_NAV_ITEMS, NAV_ITEMS, STAFF_NAV_ITEMS } from "@/components/layout/nav";

const PRIMARY = NAV_ITEMS.filter((item) => item.to !== "/voices");

export function MobileNav() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const staff = isStaff(user);
  const extra = [
    ...NAV_ITEMS.filter((item) => !PRIMARY.includes(item)),
    ...(staff ? STAFF_NAV_ITEMS : []),
    ...FOOTER_NAV_ITEMS,
  ];

  const isActive = (item) => (item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`));

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/90 backdrop-blur-xl lg:hidden">
      <nav className="mx-auto flex max-w-lg items-stretch justify-between px-2 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5">
        {PRIMARY.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className={cn("h-[19px] w-[19px]", active && "drop-shadow-sm")} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium text-muted-foreground"
            >
              <MoreHorizontal className="h-[19px] w-[19px]" />
              <span>Ещё</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-3xl pb-8">
            <SheetHeader className="text-left">
              <SheetTitle className="font-display text-xl font-normal">Все разделы</SheetTitle>
            </SheetHeader>
            <div className="mt-4 grid gap-1.5">
              {extra.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-3 text-sm",
                      isActive(item) ? "bg-secondary font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] text-primary" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}

export default MobileNav;
