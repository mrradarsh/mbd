import { useQuery } from "@tanstack/react-query";
import { fetchAllData } from "@/lib/api";
import { computeLeaderboard, computeStats } from "@/lib/compute";
import { appConfig } from "@/config/app";

export function useDashboardData() {
  const query = useQuery({
    queryKey: ["dashboard-data"],
    queryFn: fetchAllData,
    refetchInterval: appConfig.api.refreshIntervalMs,
    staleTime: 60_000,
  });

  const data = query.data;
  const leaderboard = data ? computeLeaderboard(data) : [];
  const stats = data ? computeStats(data, leaderboard) : null;

  return { ...query, leaderboard, stats, raw: data };
}
