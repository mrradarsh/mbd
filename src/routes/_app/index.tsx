import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Users,
  FileBarChart,
  Target,
  TrendingUp,
  Trophy,
  Sparkles,
  ShoppingBag,
  UserCheck,
  Crown,
  RefreshCw,
} from "lucide-react";
import { useDashboardData } from "@/hooks/useDashboardData";
import { appConfig } from "@/config/app";
import { StatusBadge } from "@/components/StatusBadge";
import { Leaderboard } from "@/components/Leaderboard";

export const Route = createFileRoute("/_app/")({
  head: () => ({
    meta: [
      { title: `${appConfig.mission.name} — Dashboard` },
      {
        name: "description",
        content: `Live leaderboard and stats for the ${appConfig.mission.name} by ${appConfig.mission.org}.`,
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { stats, leaderboard, isLoading, isError, dataUpdatedAt, refetch, isFetching } = useDashboardData();

  if (isLoading) return <Loading />;
  if (isError || !stats) return <ErrorState />;

  const top10 = leaderboard.slice(0, 10);
  const totalDays = 24;
  const avgDays =
    leaderboard.length > 0
      ? Math.round(
          (leaderboard.reduce((s, e) => s + e.reports, 0) /
            Math.max(1, leaderboard.filter((e) => e.reports > 0).length)) *
            10,
        ) / 10
      : 0;
  const progressPct = Math.min(100, (avgDays / totalDays) * 100);

  return (
    <div className="space-y-10">
      <Hero updatedAt={dataUpdatedAt} refetch={refetch} isFetching={isFetching} />

      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<Users />}
          label="Total Registrations"
          value={stats.totalRegistrations}
          accent="saffron"
          delay={0.05}
        />
        <StatCard
          icon={<UserCheck />}
          label="Active Members"
          value={stats.activeMembers}
          accent="gold"
          delay={0.1}
        />
        <StatCard
          icon={<FileBarChart />}
          label="Total Reports"
          value={stats.totalReports}
          delay={0.15}
        />
        <StatCard icon={<Target />} label="Total Leads" value={stats.totalLeads} delay={0.2} />
        <StatCard
          icon={<ShoppingBag />}
          label="Total Sales"
          value={stats.totalSales}
          accent="gold"
          delay={0.25}
        />
        <StatCard
          icon={<TrendingUp />}
          label="Mission Finishers"
          value={stats.missionFinishers}
          delay={0.3}
        />
        <StatCard
          icon={<Crown />}
          label="Growth Leaders"
          value={stats.growthLeaders}
          accent="saffron"
          delay={0.35}
        />
        <StatCard
          icon={<Trophy />}
          label="Mission Champions"
          value={Math.min(10, top10.length)}
          accent="gold"
          delay={0.4}
        />
      </section>

      {/* Mission progress */}
      <section className="card-premium rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-display">Mission Progress</h2>
            <p className="text-sm text-muted-foreground">
              Average reports submitted by active members
            </p>
          </div>
          <div className="text-right">
            <div className="font-display text-3xl text-gradient-gold">
              {avgDays}
              <span className="text-muted-foreground text-lg">/{totalDays}</span>
            </div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">
              days completed
            </div>
          </div>
        </div>
        <div className="h-3 rounded-full bg-secondary/60 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-saffron to-gold"
          />
        </div>
      </section>

      {/* Top performers podium */}
      {top10.length >= 3 && (
        <section>
          <h2 className="text-xl font-display mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" /> Top Performers
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[top10[1], top10[0], top10[2]].map((m, idx) => {
              const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              return (
                <motion.div
                  key={m.mobile}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`card-premium rounded-2xl p-6 text-center ${place === 1 ? "md:-translate-y-3 ring-1 ring-primary/40" : ""}`}
                >
                  <div
                    className={`mx-auto h-14 w-14 rounded-full grid place-items-center font-display text-2xl mb-3 ${place === 1 ? "bg-gradient-to-br from-saffron to-gold text-primary-foreground" : "bg-secondary text-foreground"}`}
                  >
                    {place}
                  </div>
                  <div className="font-display text-lg">{m.name}</div>
                  <div className="text-xs text-muted-foreground mb-3">{m.city}</div>
                  <div className="text-3xl font-display text-gradient-gold">{m.score}</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    score
                  </div>
                  <div className="mt-3 flex justify-center">
                    <StatusBadge status={m.status} />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* Leaderboard */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-xl font-display">Live Leaderboard</h2>
            <p className="text-sm text-muted-foreground">
              Sorted by score · auto-refreshes every 5 minutes
            </p>
          </div>
        </div>
        <Leaderboard entries={leaderboard} />
      </section>
    </div>
  );
}

function Hero({
  updatedAt,
  refetch,
  isFetching,
}: {
  updatedAt: number;
  refetch: () => void;
  isFetching: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl card-premium p-8 md:p-12">
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 30% 20%, oklch(0.78 0.17 65 / 0.4), transparent 50%)",
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs uppercase tracking-widest text-primary">
              <Sparkles className="h-3 w-3" /> {appConfig.mission.org}
            </div>
            <h1 className="text-4xl md:text-6xl font-display leading-tight">
              <span className="text-gradient-gold">{appConfig.mission.name}</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl">{appConfig.mission.tagline}</p>
          </div>
          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/50 hover:bg-background/80 active:scale-95 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-foreground hover:text-primary transition-all disabled:opacity-50 cursor-pointer shadow-sm"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
              {isFetching ? "Refreshing..." : "Refresh Data"}
            </button>
            <p className="text-[10px] text-muted-foreground">
              Last updated · {new Date(updatedAt || Date.now()).toLocaleTimeString()}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
  delay = 0,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent?: "saffron" | "gold";
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card-premium rounded-xl p-5"
    >
      <div
        className={`h-9 w-9 rounded-md grid place-items-center mb-3 ${accent === "saffron" ? "bg-saffron/15 text-saffron" : accent === "gold" ? "bg-gold/15 text-accent" : "bg-secondary text-muted-foreground"}`}
      >
        {icon}
      </div>
      <div className="font-display text-3xl">{value.toLocaleString()}</div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{label}</div>
    </motion.div>
  );
}

function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-48 rounded-3xl bg-card/50" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl bg-card/50" />
        ))}
      </div>
      <div className="h-96 rounded-2xl bg-card/50" />
    </div>
  );
}

function ErrorState() {
  return (
    <div className="card-premium rounded-2xl p-10 text-center">
      <h2 className="font-display text-2xl">Couldn't load mission data</h2>
      <p className="text-muted-foreground mt-2">
        Check your Apps Script URL in <code>src/config/app.ts</code>.
      </p>
    </div>
  );
}
