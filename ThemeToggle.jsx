import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Включить светлую тему" : "Включить тёмную тему"}
      className={cn(
        "relative grid h-9 w-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground",
        className,
      )}
    >
      <Sun className={cn("h-[17px] w-[17px] transition-all duration-300", isDark ? "scale-0 opacity-0" : "scale-100 opacity-100")} />
      <Moon
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-300",
          isDark ? "scale-100 opacity-100" : "scale-0 opacity-0",
        )}
      />
    </button>
  );
}

export default ThemeToggle;
