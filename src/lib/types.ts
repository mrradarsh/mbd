export interface Member {
  timestamp: string;
  name: string;
  mobile: string;
  city: string;
  business_name: string;
  business_category: string;
  revenue: string;
  challenge: string;
  daily_commitment: string; // YES / NO
  daily_reporting: string; // YES / NO
  reason: string; // Why participating
  agreement: string; // YES
}

export interface Report {
  timestamp: string;
  name: string;
  mobile: string;
  mission_day: number;
  task_completed: boolean;
  leads: number;
  sales: number;
  learning: string;
  question: string;
  achievement: string;
}

export type MemberStatus =
  | "Mission Champion"
  | "Growth Leader"
  | "Mission Finisher"
  | "Active"
  | "Inactive";

export interface LeaderboardEntry {
  rank: number;
  name: string;
  mobile: string;
  city: string;
  reports: number;
  leads: number;
  sales: number;
  score: number;
  status: MemberStatus;
}

export interface DashboardStats {
  totalRegistrations: number;
  activeMembers: number;
  totalReports: number;
  totalLeads: number;
  totalSales: number;
  missionFinishers: number;
  growthLeaders: number;
}

export interface ApiPayload {
  members: Member[];
  reports: Report[];
}
