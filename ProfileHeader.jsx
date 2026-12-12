import { useState } from "react";
import { Loader2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";

const ROLE_LABEL = { admin: "Администратор", moderator: "Модератор", student: "Ученик" };

export function ProfileHeader({ user }) {
  const { refresh } = useAuth();
  const [value, setValue] = useState(user?.display_name || "");
  const [saving, setSaving] = useState(false);

  const displayName = user?.display_name || user?.full_name || "Ученик";
  const roleLabel = user?.role === "admin" ? ROLE_LABEL.admin : ROLE_LABEL[user?.staff_role] || ROLE_LABEL.student;
  const joined = user?.created_date
    ? new Date(user.created_date).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
    : null;

  const trimmed = value.trim();
  const canSave = trimmed.length >= 2 && trimmed !== (user?.display_name || "");

  async function save(event) {
    event.preventDefault();
    if (!canSave || saving) return;
    setSaving(true);
    try {
      await base44.auth.updateMe({ display_name: trimmed });
      await refresh();
      toast.success("Имя сохранено");
    } catch (error) {
      toast.error(error?.message || "Не удалось сохранить имя");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-normal leading-tight text-foreground">{displayName}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium">
              <UserRound className="h-3 w-3" />
              {roleLabel}
            </span>
            {user?.email && <span className="truncate">{user.email}</span>}
            {joined && <span>в школе с {joined}</span>}
          </div>
        </div>
      </div>

      <form onSubmit={save} className="mt-5 rounded-xl border border-border/80 bg-secondary/30 p-4">
        <Label htmlFor="profile-name" className="text-[12.5px]">
          Имя или ник
        </Label>
        <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
          <Input
            id="profile-name"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={24}
            placeholder="Например: Аня или anya_9b"
          />
          <Button type="submit" disabled={!canSave || saving} className="shrink-0 gap-2">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Сохранить
          </Button>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-muted-foreground">
          Это имя видят другие ученики, когда ты публикуешь сообщение без анонимности. Фамилию, телефон и другие личные
          данные указывать не нужно. Свои прошлые записи можно удалить или оставить анонимными — они подписаны так, как
          было на момент публикации.
        </p>
      </form>
    </section>
  );
}

export default ProfileHeader;
