import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { PollComposer } from "@/components/polls/PollComposer";
import { setPollStatus } from "@/lib/server-fns";

export function PollsTab() {
  const queryClient = useQueryClient();
  const setStatus = useServerFn(setPollStatus);
  const [composerOpen, setComposerOpen] = useState(false);

  const { data: polls = [], refetch } = useQuery({
    queryKey: ["admin-polls"],
    queryFn: async () => {
      const page = await base44.entities.Poll.list({ sort: "-created_date", limit: 50 });
      return page.items ?? [];
    },
  });

  const toggle = async (poll) => {
    try {
      await setStatus({ data: { id: poll.id, status: poll.status === "open" ? "closed" : "open" } });
      await refetch();
      toast.success(poll.status === "open" ? "Опрос завершён" : "Опрос снова открыт");
    } catch (error) {
      toast.error(error?.message || "Не удалось изменить опрос");
    }
  };

  return (
    <div className="space-y-3">
      <Button className="gap-2 rounded-full" onClick={() => setComposerOpen(true)}>
        <Plus className="h-4 w-4" /> Новый опрос
      </Button>

      {polls.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border bg-card/60 px-4 py-10 text-center text-[12.5px] text-muted-foreground">
          Опросов пока нет.
        </p>
      )}

      {polls.map((poll) => (
        <article key={poll.id} className="rounded-2xl border border-border/80 bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-[14px] font-medium text-foreground">{poll.question}</p>
              <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                {poll.total_votes || 0} голосов · {(poll.options ?? []).length} вариантов
              </p>
            </div>
            <Button size="sm" variant="outline" className="rounded-full" onClick={() => toggle(poll)}>
              {poll.status === "open" ? "Завершить" : "Открыть"}
            </Button>
          </div>
          <ul className="mt-2 space-y-1">
            {(poll.options ?? []).map((option) => (
              <li key={option.id} className="flex justify-between text-[12px] text-muted-foreground">
                <span>{option.label}</span>
                <span>{option.votes || 0}</span>
              </li>
            ))}
          </ul>
        </article>
      ))}

      <PollComposer
        open={composerOpen}
        onOpenChange={setComposerOpen}
        onDone={() => {
          refetch();
          queryClient.invalidateQueries({ queryKey: ["polls"] });
        }}
      />
    </div>
  );
}

export default PollsTab;
