import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export function useFeed(entity, { category, sort = "new" } = {}) {
  return useQuery({
    queryKey: ["feed", entity, category ?? "all", sort],
    queryFn: async () => {
      const query = { published: true };
      if (category && category !== "all") query.category = category;
      const page = await base44.entities[entity].filter(query, {
        sort: sort === "popular" ? "-likes" : "-created_date",
        limit: 40,
      });
      return page.items ?? [];
    },
  });
}

export function useMyReactions(targetType) {
  return useQuery({
    queryKey: ["reactions", targetType],
    queryFn: async () => {
      const items = await base44.entities.Reaction.filter({ target_type: targetType });
      return new Set((items ?? []).map((reaction) => reaction.target_id));
    },
  });
}
