import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { useDashboardData } from "@/hooks/useDashboardData";
import { StatusBadge } from "@/components/StatusBadge";
import { appConfig } from "@/config/app";

export const Route = createFileRoute("/_app/members")({
  head: () => ({
    meta: [
      { title: `Members — ${appConfig.mission.name}` },
      {
        name: "description",
        content: "Browse all registered members, their progress, and scores.",
      },
    ],
  }),
  component: MembersPage,
});

function MembersPage() {
  const { leaderboard, raw, isLoading } = useDashboardData();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leaderboard;
    return leaderboard.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.city.toLowerCase().includes(q) ||
        e.mobile.includes(q),
    );
  }, [leaderboard, query]);

  const selectedMember = selected
    ? (raw?.members.find((m) => m.mobile === selected) ?? null)
    : null;
  const selectedEntry = selected ? (leaderboard.find((e) => e.mobile === selected) ?? null) : null;
  const selectedReports = selected ? (raw?.reports.filter((r) => r.mobile === selected) ?? []) : [];

  if (isLoading) return <div className="h-96 rounded-2xl bg-card/50 animate-pulse" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display text-gradient-gold">Members</h1>
        <p className="text-muted-foreground">{leaderboard.length} registered participants</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, city, or mobile..."
          className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>

      <div className="grid lg:grid-cols-[1fr_380px] gap-6">
        <div className="card-premium rounded-2xl overflow-hidden">
          <div className="max-h-[640px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card/95 backdrop-blur text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-3">Name</th>
                  <th className="text-left px-4 py-3">City</th>
                  <th className="text-right px-4 py-3">Reports</th>
                  <th className="text-right px-4 py-3">Score</th>
                  <th className="text-left px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr
                    key={e.mobile}
                    onClick={() => setSelected(e.mobile)}
                    className={`border-t border-border/40 cursor-pointer hover:bg-secondary/40 transition-colors ${selected === e.mobile ? "bg-primary/5" : ""}`}
                  >
                    <td className="px-4 py-3 font-medium">{e.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{e.city}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{e.reports}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-display text-primary">
                      {e.score}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={e.status} />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                      No members found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="card-premium rounded-2xl p-6 h-fit sticky top-24">
          {!selectedMember || !selectedEntry ? (
            <div className="text-center text-muted-foreground py-12">
              <p className="text-sm">Select a member to view their profile</p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="h-14 w-14 rounded-full bg-gradient-to-br from-saffron to-gold grid place-items-center font-display text-xl text-primary-foreground mb-3">
                  {selectedMember.name.charAt(0)}
                </div>
                <h3 className="font-display text-xl">{selectedMember.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedMember.city} · {selectedMember.business_name}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {selectedMember.business_category}
                </p>
                <div className="mt-2">
                  <StatusBadge status={selectedEntry.status} />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat label="Reports" value={selectedEntry.reports} />
                <Stat label="Leads" value={selectedEntry.leads} />
                <Stat label="Sales" value={selectedEntry.sales} />
              </div>
              <div className="rounded-lg bg-secondary/40 p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Score · Rank
                </div>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="font-display text-3xl text-gradient-gold">
                    {selectedEntry.score}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="font-display text-xl">#{selectedEntry.rank}</span>
                </div>
              </div>
              <div className="text-sm">
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Revenue range
                </div>
                <div>{selectedMember.revenue}</div>
              </div>
              <div className="text-sm">
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Biggest Challenge
                </div>
                <div>{selectedMember.challenge}</div>
              </div>
              <div className="text-sm">
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                  Why participating
                </div>
                <div className="text-muted-foreground">{selectedMember.reason}</div>
              </div>
              <div className="flex gap-2 text-[10px]">
                <span
                  className={`rounded-full border px-2 py-0.5 ${selectedMember.daily_commitment === "YES" ? "border-success/40 text-success" : "border-border text-muted-foreground"}`}
                >
                  Commitment: {selectedMember.daily_commitment}
                </span>
                <span
                  className={`rounded-full border px-2 py-0.5 ${selectedMember.daily_reporting === "YES" ? "border-success/40 text-success" : "border-border text-muted-foreground"}`}
                >
                  Reporting: {selectedMember.daily_reporting}
                </span>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                  Recent Reports
                </div>
                <div className="space-y-1 max-h-48 overflow-auto pr-1">
                  {selectedReports
                    .slice(-8)
                    .reverse()
                    .map((r, i) => (
                      <div key={i} className="py-1.5 border-b border-border/40">
                        <div className="flex justify-between text-xs">
                          <span>Day {r.mission_day}</span>
                          <span className="text-muted-foreground">
                            L:{r.leads} · S:{r.sales}
                          </span>
                        </div>
                        {r.achievement && (
                          <div className="text-[11px] text-muted-foreground mt-0.5 truncate">
                            🏆 {r.achievement}
                          </div>
                        )}
                      </div>
                    ))}
                  {selectedReports.length === 0 && (
                    <p className="text-xs text-muted-foreground">No reports yet</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-secondary/40 py-3">
      <div className="font-display text-xl">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
