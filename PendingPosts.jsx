import { Clock3, ShieldCheck } from "lucide-react";

const KIND_LABEL = {
  suggestion: "Предложение",
  problem: "Проблема",
  voice: "Свободный голос",
};

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PendingPosts({ posts = [] }) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-6">
      <h2 className="flex items-center gap-2 text-[15px] font-medium text-foreground">
        <Clock3 className="h-4 w-4 text-amber-600 dark:text-amber-400" /> На проверке
      </h2>
      <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
        Эти сообщения задержал фильтр модерации. В общей ленте их пока нет: модератор проверит текст и опубликует его.
      </p>

      <div className="mt-3 space-y-2.5">
        {posts.map((post) => (
          <article
            key={`${post.kind}-${post.id}`}
            className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {KIND_LABEL[post.kind] ?? "Сообщение"}
              </span>
              <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Ждёт проверки
              </span>
            </div>
            <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[13.5px] leading-relaxed text-foreground/90">
              {post.title}
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5" /> Отправлено {formatDate(post.created_date)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default PendingPosts;
