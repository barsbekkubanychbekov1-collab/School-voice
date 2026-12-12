import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { submitEntry } from "@/lib/server-fns";

export function CommentsSection({ targetType, targetId, onCountChange }) {
  const queryClient = useQueryClient();
  const send = useServerFn(submitEntry);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [issue, setIssue] = useState(null);

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", targetType, targetId],
    queryFn: async () => {
      const page = await base44.entities.Comment.filter(
        { target_type: targetType, target_id: targetId, published: true },
        { sort: "created_date", limit: 50 },
      );
      return page.items ?? [];
    },
  });

  const submitComment = async (event) => {
    event.preventDefault();
    if (sending || body.trim().length < 2) return;
    setSending(true);
    setIssue(null);
    try {
      const result = await send({
        data: { kind: "comment", body: body.trim(), targetType, targetId, anonymous: true },
      });
      if (result.action === "published") {
        setBody("");
        await queryClient.invalidateQueries({ queryKey: ["comments", targetType, targetId] });
        onCountChange?.();
      } else {
        setIssue(result.issues?.[0] ?? null);
      }
    } catch (error) {
      toast.error(error?.message || "Не удалось отправить комментарий");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-3 space-y-3 border-t border-border/70 pt-3">
      {isLoading && <p className="text-[12px] text-muted-foreground">Загружаем комментарии…</p>}
      {!isLoading && comments.length === 0 && (
        <p className="text-[12px] text-muted-foreground">Пока нет комментариев. Скажи первое слово.</p>
      )}

      <ul className="space-y-2.5">
        {comments.map((comment) => (
          <li key={comment.id} className="rounded-xl bg-secondary/40 px-3 py-2">
            <p className="text-[11px] font-medium text-muted-foreground">
              {comment.author_name || (comment.anonymous ? "Анонимный голос" : "Ученик")}
            </p>
            <p className="mt-0.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground/90">{comment.body}</p>
          </li>
        ))}
      </ul>

      <form onSubmit={submitComment} className="space-y-2">
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={2}
          maxLength={600}
          placeholder="Написать комментарий…"
          className="min-h-[64px] resize-none text-[13px]"
        />
        {issue && (
          <p className="rounded-lg bg-rose-500/10 px-2.5 py-1.5 text-[11.5px] text-rose-700 dark:text-rose-300">
            {issue.title}: {issue.detail}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" size="sm" variant="secondary" disabled={sending || body.trim().length < 2} className="gap-1.5">
            {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Отправить
          </Button>
        </div>
      </form>
    </div>
  );
}

export default CommentsSection;
