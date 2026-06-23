import { appConfig } from "@/config/app";
import type { ApiPayload, DashboardStats, LeaderboardEntry, MemberStatus } from "./types";

export function computeLeaderboard({ members, reports }: ApiPayload): LeaderboardEntry[] {
  const byMobile = new Map<string, LeaderboardEntry>();

  for (const m of members) {
    byMobile.set(m.mobile, {
      rank: 0,
      name: m.name,
      mobile: m.mobile,
      city: m.city,
      reports: 0,
      leads: 0,
      sales: 0,
      score: 0,
      status: "Inactive",
    });
  }

  for (const r of reports) {
    const e = byMobile.get(r.mobile);
    if (!e) continue;
    e.reports += 1;
    e.leads += r.leads;
    e.sales += r.sales;
    e.score +=
      (r.task_completed ? appConfig.score.perTask : 0) +
      r.leads * appConfig.score.perLead +
      r.sales * appConfig.score.perSale;
  }

  const list = Array.from(byMobile.values()).sort((a, b) => b.score - a.score);
  list.forEach((e, i) => {
    e.rank = i + 1;
    e.status = deriveStatus(e, i);
  });
  return list;
}

function deriveStatus(e: LeaderboardEntry, indexInSorted: number): MemberStatus {
  const { missionFinisher, growthLeader, missionChampion } = appConfig.status;
  if (indexInSorted < missionChampion.topRank && e.reports > 0) return "Mission Champion";
  if (e.reports >= growthLeader.reportsRequired && e.score >= growthLeader.scoreRequired)
    return "Growth Leader";
  if (e.reports >= missionFinisher.reportsRequired) return "Mission Finisher";
  if (e.reports > 0) return "Active";
  return "Inactive";
}

export function computeStats(data: ApiPayload, board: LeaderboardEntry[]): DashboardStats {
  return {
    totalRegistrations: data.members.length,
    activeMembers: board.filter((b) => b.reports > 0).length,
    totalReports: data.reports.length,
    totalLeads: data.reports.reduce((s, r) => s + r.leads, 0),
    totalSales: data.reports.reduce((s, r) => s + r.sales, 0),
    missionFinishers: board.filter(
      (b) =>
        b.status === "Mission Finisher" ||
        b.status === "Growth Leader" ||
        b.status === "Mission Champion",
    ).length,
    growthLeaders: board.filter(
      (b) => b.status === "Growth Leader" || b.status === "Mission Champion",
    ).length,
  };
}
