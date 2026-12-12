import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { listStaff, setStaffRole } from "@/lib/server-fns";

const ROLE_LABEL = { student: "Ученик", moderator: "Модератор", admin: "Администратор" };

export function RolesTab() {
  const load = useServerFn(listStaff);
  const save = useServerFn(setStaffRole);
  const { data: users = [], isLoading, refetch } = useQuery({ queryKey: ["staff-users"], queryFn: () => load() });

  const change = async (userId, staffRole) => {
    try {
      await save({ data: { userId, staffRole } });
      await refetch();
      toast.success("Роль обновлена");
    } catch (error) {
      toast.error(error?.message || "Не удалось изменить роль");
    }
  };

  if (isLoading) return <div className="h-40 animate-pulse rounded-2xl border border-border/70 bg-card" />;

  return (
    <div className="space-y-3">
      <p className="text-[12px] leading-relaxed text-muted-foreground">
        Модераторы проверяют публикации и меняют статусы. Конфиденциальные обращения видит только администратор.
        Администраторы также могут управлять ролями — назначай их осознанно.
      </p>

      {users.map((user) => (
        <div
          key={user.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card p-3.5"
        >
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-medium text-foreground">{user.full_name || "Без имени"}</p>
            <p className="truncate text-[11.5px] text-muted-foreground">{user.email}</p>
          </div>
          <Select value={user.staff_role} onValueChange={(value) => change(user.id, value)}>
            <SelectTrigger className="h-9 w-[170px] text-[12.5px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ROLE_LABEL).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ))}
    </div>
  );
}

export default RolesTab;
