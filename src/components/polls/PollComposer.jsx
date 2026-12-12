import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPoll } from "@/lib/server-fns";

const emptyOptions = ["", "", ""];

export function PollComposer({ open, onOpenChange, onDone }) {
  const create = useServerFn(createPoll);
  const [question, setQuestion] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState(emptyOptions);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuestion("");
    setDescription("");
    setOptions(emptyOptions);
  }, [open]);

  const filled = options.map((option) => option.trim()).filter(Boolean);

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (filled.length < 2) {
      toast.error("Добавь минимум два варианта ответа");
      return;
    }
    setSaving(true);
    try {
      await create({ data: { question: question.trim(), description: description.trim(), options: filled } });
      toast.success("Опрос создан");
      onOpenChange(false);
      onDone?.();
    } catch (error) {
      toast.error(error?.message || "Не удалось создать опрос");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">Новый опрос</DialogTitle>
          <DialogDescription>Результаты ученики увидят в виде диаграмм после голосования.</DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="poll-question">Вопрос</Label>
            <Input
              id="poll-question"
              value={question}
              maxLength={180}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Нужна ли школе зона отдыха?"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="poll-description">Пояснение (необязательно)</Label>
            <Input
              id="poll-description"
              value={description}
              maxLength={500}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Коротко, зачем этот опрос"
            />
          </div>

          <div className="space-y-2">
            <Label>Варианты ответа</Label>
            {options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={option}
                  maxLength={120}
                  onChange={(event) =>
                    setOptions((prev) => prev.map((item, i) => (i === index ? event.target.value : item)))
                  }
                  placeholder={`Вариант ${index + 1}`}
                />
                {options.length > 2 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== index))}
                    aria-label="Удалить вариант"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {options.length < 6 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() => setOptions((prev) => [...prev, ""])}
              >
                <Plus className="h-3.5 w-3.5" /> Добавить вариант
              </Button>
            )}
          </div>

          <Button type="submit" disabled={saving || question.trim().length < 5} className="w-full gap-2 rounded-full">
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Создать опрос
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default PollComposer;
