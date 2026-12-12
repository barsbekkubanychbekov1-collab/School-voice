import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { listMyNotifications } from "@/lib/server-fns";

export function useNotifications() {
  const load = useServerFn(listMyNotifications);
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => load(),
    staleTime: 20000,
  });
}
