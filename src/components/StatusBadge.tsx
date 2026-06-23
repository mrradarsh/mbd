import type { MemberStatus } from "@/lib/types";

const styles: Record<MemberStatus, string> = {
  "Mission Champion":
    "bg-gradient-to-r from-saffron to-gold text-primary-foreground border-transparent",
  "Growth Leader": "bg-primary/15 text-primary border-primary/30",
  "Mission Finisher": "bg-success/15 text-success border-success/30",
  Active: "bg-secondary text-foreground border-border",
  Inactive: "bg-secondary/40 text-muted-foreground border-border/60",
};

export function StatusBadge({ status }: { status: MemberStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${styles[status]}`}
    >
      {status}
    </span>
  );
}
