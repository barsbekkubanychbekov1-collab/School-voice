import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { setEntryStatus } from "@/lib/server-fns";
import { STATUSES } from "@/lib/taxonomy";

export function StatusControl({ entity, id, status, reply, published = true, onDone, publishAction = false }) {
  const save = useServerFn(setEntryStatus);
  const [nextStatus, setNextStatus] = useState(status || "new");
  const [text, setText] = useState(reply || "");
  const [saving, setSaving] = useState(false);

  const submit = async (extra = {}) => {
    setSaving(true);
    try {
      await save({
        data: {
          entity,
          id,
          status: extra.status || nextStatus,
          reply: text.trim(),
          publish: extra.publish,
        },
      });
      toast.success("Сохранено");
      onDone?.();
    } catch (error) {
      toast.error(error?.message || "Не удалось сохранить");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-3 space-y-2 border-t border-border/70 pt-3">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={nextStatus} onValueChange={setNextStatus}>
          <SelectTrigger className="h-9 w-[210px] text-[12.5px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button size="sm" className="gap-1.5 rounded-full" disabled={saving} onClick={() => submit()}>
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
          Сохранить
        </Button>
        {publishAction && !published && (
          <Button
            size="sm"
            variant="outline"
            className="rounded-full"
            disabled={saving}
            onClick={() => submit({ publish: true, status: "accepted" })}
          >
            Опубликовать
          </Button>
        )}
      </div>
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        rows={2}
        maxLength={2000}
        placeholder="Ответ ученику (появится под сообщением)"
        className="min-h-[60px] resize-none text-[12.5px]"
      />
    </div>
  );
}

export default StatusControl;
