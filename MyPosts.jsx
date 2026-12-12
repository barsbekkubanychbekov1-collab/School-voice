import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { StatusBadge } from "@/components/posts/Badges";

const KIND_META = {
  suggestion: { label: "Предложение", to: "/suggestions" },
  problem: { label: "Проблема", to: "/problems" },
  voice: { label: "Свободный голос", to: "/voices" },
};

export function MyPosts({ posts = [] }) {
  return (
    <section className="mt-6">
      <h2 className="text-[15px] font-medium text-foreground">Мои сообщения</h2>
      <p className="mt-1 text-[12px] text-muted-foreground">Последние записи, которые ты отправил в школу.</p>

      {posts.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center">
          <p className="text-[13px] text-muted-foreground">
            Пока пусто. Начни с предложения или расскажи о том, что волнует.
          </p>
          <Link to="/suggestions" search={{ compose: 1 }} className="mt-2 inline-block text-[12.5px] font-medium text-primary hover:underline">
            Предложить улучшение
          </Link>
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {posts.map((post) => {
            const meta = KIND_META[post.kind] ?? KIND_META.suggestion;
            return (
              <Link
                key={`${post.kind}-${post.id}`}
                to={meta.to}
                className="block rounded-2xl border border-border/80 bg-card p-4 transition-colors hover:border-primary/25"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {meta.label}
                  </span>
                  {post.status && <StatusBadge status={post.status} />}
                  {!post.published && (
                    <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      На проверке
                    </span>
                  )}
                </div>
                <p className="mt-1.5 line-clamp-2 text-[13.5px] leading-relaxed text-foreground/90">{post.title}</p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" />
                  {post.likes}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MyPosts;
