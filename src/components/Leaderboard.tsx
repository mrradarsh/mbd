import type { LeaderboardEntry } from "@/lib/types";
import { StatusBadge } from "./StatusBadge";
import { Crown, Medal, Award } from "lucide-react";

export function Leaderboard({ entries }: { entries: LeaderboardEntry[] }) {
  return (
    <div className="card-premium rounded-2xl overflow-hidden">
      <div className="max-h-[640px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card/95 backdrop-blur text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left px-4 py-3 w-16">Rank</th>
              <th className="text-left px-4 py-3">Name</th>
              <th className="text-right px-4 py-3">Reports</th>
              <th className="text-right px-4 py-3">Leads</th>
              <th className="text-right px-4 py-3">Sales</th>
              <th className="text-right px-4 py-3">Score</th>
              <th className="text-left px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr
                key={e.mobile}
                className="border-t border-border/40 hover:bg-secondary/40 transition-colors"
              >
                <td className="px-4 py-3">
                  <RankCell rank={e.rank} />
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium">{e.name}</div>
                  <div className="text-xs text-muted-foreground">{e.city}</div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{e.reports}</td>
                <td className="px-4 py-3 text-right tabular-nums">{e.leads}</td>
                <td className="px-4 py-3 text-right tabular-nums">{e.sales}</td>
                <td className="px-4 py-3 text-right tabular-nums font-display text-primary text-base">
                  {e.score}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={e.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RankCell({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="inline-flex items-center gap-1.5 font-display">
        <Crown className="h-4 w-4 text-accent" />
        {rank}
      </span>
    );
  if (rank === 2)
    return (
      <span className="inline-flex items-center gap-1.5 font-display">
        <Medal className="h-4 w-4 text-muted-foreground" />
        {rank}
      </span>
    );
  if (rank === 3)
    return (
      <span className="inline-flex items-center gap-1.5 font-display">
        <Award className="h-4 w-4 text-saffron" />
        {rank}
      </span>
    );
  return <span className="text-muted-foreground font-display">{rank}</span>;
}
