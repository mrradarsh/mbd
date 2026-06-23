import { appConfig, shouldUseMock } from "@/config/app";
import { getMockData } from "./mock-data";
import type { ApiPayload, Member } from "./types";

interface RawReport {
  timestamp: string;
  name: string;
  mobile: string;
  mission_day: string | number;
  task_completed: boolean | string | number;
  leads: string | number;
  sales: string | number;
  learning: string;
  question: string;
  achievement: string;
}

function xhrGet(url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Invalid JSON from API"));
        }
      } else {
        reject(new Error(`API error ${xhr.status}`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error reaching Apps Script"));
    xhr.send();
  });
}

export async function fetchAllData(): Promise<ApiPayload> {
  if (shouldUseMock()) {
    await new Promise((r) => setTimeout(r, 200));
    return getMockData();
  }
  const json = (await xhrGet(`${appConfig.api.url}?action=all`)) as {
    members?: Member[];
    reports?: RawReport[];
  };
  // Apps Script returns { members, reports }
  return {
    members: json.members ?? [],
    reports: (json.reports ?? []).map((r: RawReport) => ({
      ...r,
      mission_day: Number(r.mission_day) || 0,
      leads: Number(r.leads) || 0,
      sales: Number(r.sales) || 0,
      task_completed:
        r.task_completed === true ||
        r.task_completed === "TRUE" ||
        r.task_completed === "Yes" ||
        r.task_completed === 1,
    })),
  };
}
