import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Loader2, Lock, ShieldAlert, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { submitEntry } from "@/lib/server-fns";
import { PROBLEM_CATEGORIES, SUGGESTION_CATEGORIES, VOICE_TOPICS } from "@/lib/taxonomy";
import { cn } from "@/lib/utils";

const CONFIG = {
  suggestion: {
    heading: "Предложить улучшение",
    intro: "Чего не хватает школе? Что сделать комфортнее, интереснее, честнее?",
    submit: "Опубликовать",
    categoryList: SUGGESTION_CATEGORIES,
    categoryLabel: "Тема",
    withTitle: true,
    withAnonymous: true,
    defaultAnonymous: false,
  },
  problem: {
    heading: "Сообщить о проблеме",
    intro: "Опиши, что происходит. Сообщение появится в общей ленте без твоего имени.",
    submit: "Отправить",
    categoryList: PROBLEM_CATEGORIES,
    categoryLabel: "Категория",
    withTitle: true,
    withAnonymous: true,
    defaultAnonymous: true,
  },
  voice: {
    heading: "Свободный голос",
    intro: "Мысли вслух: что нравится, что раздражает, что хочется сказать администрации.",
    submit: "Опубликовать",
    withAnonymous: true,
    defaultAnonymous: true,
  },
  confidential: {
    heading: "Конфиденциальное обращение",
    intro: "Это обращение увидят только администраторы школы. В общую ленту оно не попадает.",
    submit: "Отправить ответственному сотруднику",
    categoryList: PROBLEM_CATEGORIES,
    categoryLabel: "Категория",
    withAnonymous: false,
    confidential: true,
  },
};

const initialState = {
  title: "",
  body: "",
  category: "",
  topic: "change",
  contact: "",
  urgent: false,
};

export function EntryComposer({ kind = "suggestion", open, onOpenChange, onDone }) {
  const config = CONFIG[kind] ?? CONFIG.suggestion;
  const submit = useServerFn(submitEntry);
  const [form, setForm] = useState(initialState);
  const [anonymous, setAnonymous] = useState(config.defaultAnonymous);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!open) return;
    setForm({ ...initialState, category: config.categoryList?.[0]?.value ?? "other" });
    setAnonymous(config.defaultAnonymous);
    setResult(null);
    setError(null);
  }, [open, kind]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (form.body.trim().length < 10) {
      setError("Напиши сообщение — хотя бы пару предложений (минимум 10 символов).");
      return;
    }
    setError(null);
    setSubmitting(true);
    setResult(null);
    try {
      const response = await submit({
        data: {
          kind,
          title: form.title.trim(),
          body: form.body.trim(),
          category: form.category || "other",
          topic: form.topic,
          contact: form.contact.trim(),
          anonymous,
          urgent: form.urgent,
        },
      });
      setResult(response);
      if (response.action === "published") {
        toast.success(
          response.contacts_masked
            ? "Опубликовано. Телефон, почта и адрес скрыты из публичного текста."
            : "Опубликовано",
        );
        onOpenChange(false);
        onDone?.();
      } else if (response.action === "confidential") {
        toast.success("Обращение передано ответственному сотруднику");
        onOpenChange(false);
        onDone?.();
      }
    } catch (err) {
      const message = err?.message || "Не удалось отправить сообщение";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const blocked = result && ["block", "needs_edit", "rate_limited"].includes(result.action);
  const tooShort = form.body.trim().length < 10;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-normal">{config.heading}</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">{config.intro}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-1 space-y-4">
          {config.withTitle && (
            <div className="space-y-1.5">
              <Label htmlFor="entry-title">Короткое название</Label>
              <Input
                id="entry-title"
                value={form.title}
                maxLength={120}
                onChange={(event) => update("title", event.target.value)}
                placeholder={kind === "problem" ? "Например: шум в столовой" : "Например: зона отдыха на втором этаже"}
              />
            </div>
          )}

          {config.categoryList && (
            <div className="space-y-1.5">
              <Label>{config.categoryLabel}</Label>
              <Select value={form.category} onValueChange={(value) => update("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выбери категорию" />
                </SelectTrigger>
                <SelectContent>
                  {config.categoryList.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {kind === "voice" && (
            <div className="space-y-1.5">
              <Label>О чём</Label>
              <Select value={form.topic} onValueChange={(value) => update("topic", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {VOICE_TOPICS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="entry-body">{kind === "confidential" ? "Что случилось" : "Сообщение"}</Label>
            <Textarea
              id="entry-body"
              value={form.body}
              onChange={(event) => update("body", event.target.value)}
              rows={kind === "confidential" ? 6 : 5}
              maxLength={4000}
              placeholder="Опиши подробнее: что происходит, где, как давно."
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>
                {tooShort
                  ? "Ещё немного текста — минимум 10 символов."
                  : "Пиши по существу — критика школы разрешена и приветствуется."}
              </span>
              <span>{form.body.length}/4000</span>
            </div>
          </div>

          {kind === "confidential" && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="entry-contact">Как с тобой связаться (необязательно)</Label>
                <Input
                  id="entry-contact"
                  value={form.contact}
                  maxLength={160}
                  onChange={(event) => update("contact", event.target.value)}
                  placeholder="Например: скажи через классного руководителя"
                />
              </div>
              <label className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 p-3">
                <Switch checked={form.urgent} onCheckedChange={(value) => update("urgent", value)} className="mt-0.5" />
                <span className="text-[12.5px] leading-snug text-foreground/85">
                  <span className="font-medium">Нужна срочная помощь.</span> Ситуация опасна прямо сейчас — обращение
                  получит отметку «срочно».
                </span>
              </label>
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[12px] leading-relaxed text-amber-800 dark:text-amber-200">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Обращение не публикуется и не видно другим ученикам и модераторам — только администрации. Полной
                  технической анонимности нет: система сохраняет, кто отправил, чтобы можно было помочь.
                </span>
              </div>
            </>
          )}

          {config.withAnonymous && (
            <label className="flex items-start gap-3 rounded-xl border border-border bg-secondary/40 p-3">
              <Switch checked={anonymous} onCheckedChange={setAnonymous} className="mt-0.5" />
              <span className="text-[12.5px] leading-snug text-foreground/85">
                <span className="font-medium">Опубликовать без имени.</span> В ленте будет «Анонимный голос». Автор
                записи сохраняется в системе для безопасности — полной анонимности нет.
              </span>
            </label>
          )}

          {error && (
            <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3 text-[12.5px] leading-relaxed text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {result?.issues?.length > 0 && (
            <div
              className={cn(
                "rounded-xl border p-3",
                blocked
                  ? "border-rose-500/25 bg-rose-500/10"
                  : result.action === "review"
                    ? "border-amber-500/25 bg-amber-500/10"
                    : "border-sky-500/25 bg-sky-500/10",
              )}
            >
              {result.issues.map((issue) => (
                <div key={issue.title} className="flex items-start gap-2.5">
                  {issue.level >= 2 ? (
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                  )}
                  <div>
                    <p className="text-[12.5px] font-medium text-foreground">{issue.title}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">{issue.detail}</p>
                  </div>
                </div>
              ))}
              {result.masked && result.masked !== form.body && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2.5 w-full gap-2"
                  onClick={() => {
                    update("body", result.masked);
                    setResult(null);
                  }}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Подставить исправленный текст
                </Button>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-[11px] leading-snug text-muted-foreground">
              Отправляя, ты соглашаешься с правилами: без оскорблений, чужих данных и травли.
            </p>
            <Button type="submit" disabled={submitting} className="shrink-0 gap-2 rounded-full px-5">
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {config.submit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default EntryComposer;
