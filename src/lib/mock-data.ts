import type { ApiPayload, Member, Report } from "./types";

const names = [
  "Aarav Patil",
  "Sneha Deshmukh",
  "Rohan Joshi",
  "Priya Kulkarni",
  "Aditya Pawar",
  "Neha Shinde",
  "Vikram Jadhav",
  "Ananya More",
  "Siddharth Bhosale",
  "Kavya Gokhale",
  "Omkar Sawant",
  "Riya Kale",
  "Tejas Mhatre",
  "Isha Naik",
  "Atharva Phadke",
  "Sanika Wagh",
  "Pranav Khot",
  "Mitali Chavan",
  "Saurabh Salunke",
  "Aishwarya Gaikwad",
  "Yash Bhandari",
  "Pooja Marathe",
  "Kunal Nikam",
  "Shreya Rane",
  "Harsh Chitale",
];
const cities = ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Solapur", "Kolhapur"];
const categories = [
  "D2C Apparel",
  "Coaching",
  "Cloud Kitchen",
  "Real Estate",
  "Digital Agency",
  "Manufacturing",
  "Wellness Clinic",
  "EdTech",
];
const revenues = [
  "Below 50,000 INR",
  "50,000 - 1 Lakh INR",
  "1 Lakh - 3 Lakh INR",
  "3 Lakh - 10 Lakh INR",
  "10 Lakh+ INR",
];
const challenges = [
  "Customers मिळत नाहीत",
  "Leads मिळतात पण Sales होत नाही",
  "Follow-up होत नाही",
  "Content मधून Result मिळत नाही",
  "Referral मिळत नाहीत",
  "Team Manage होत नाही",
  "Revenue Stable नाही",
];
const reasons = [
  "Business ला next level वर घेऊन जायचंय.",
  "Consistent leads आणि sales हवे आहेत.",
  "Discipline आणि accountability साठी.",
  "Network आणि learning साठी.",
];
const achievements = [
  "आज 2 नवीन customers closed!",
  "Instagram reach 3x वाढली.",
  "First B2B deal signed today.",
  "Referral मधून 5 leads आले.",
  "",
];

const rand = (n: number) => Math.floor(Math.random() * n);

export function getMockData(): ApiPayload {
  const members: Member[] = names.map((name, i) => ({
    timestamp: new Date(2026, 5, 1 + (i % 5)).toISOString(),
    name,
    mobile: "98" + String(10000000 + i * 12345).slice(0, 8),
    city: cities[i % cities.length],
    business_name: `${name.split(" ")[0]} Enterprises`,
    business_category: categories[i % categories.length],
    revenue: revenues[i % revenues.length],
    challenge: challenges[i % challenges.length],
    daily_commitment: "YES",
    daily_reporting: "YES",
    reason: reasons[i % reasons.length],
    agreement: "YES",
  }));

  const reports: Report[] = [];
  members.forEach((m, idx) => {
    const days = Math.min(24, Math.max(0, 24 - idx + rand(6)));
    for (let d = 1; d <= days; d++) {
      reports.push({
        timestamp: new Date(2026, 5, d).toISOString(),
        name: m.name,
        mobile: m.mobile,
        mission_day: d,
        task_completed: Math.random() > 0.15,
        leads: rand(8),
        sales: rand(3),
        learning: "Focused outreach + 5 follow-ups.",
        question: "",
        achievement: achievements[(d + idx) % achievements.length],
      });
    }
  });

  return { members, reports };
}
