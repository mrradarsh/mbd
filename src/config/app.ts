/**
 * Centralized configuration.
 * Replace API_URL with your deployed Google Apps Script Web App URL.
 * No other file changes required.
 */
export const appConfig = {
  mission: {
    name: "July Customer Mission",
    org: "Maharashtra Business Growth Movement",
    tagline: "24 Days. One Mission. Unstoppable Growth.",
  },
  api: {
    url: "https://script.google.com/macros/s/AKfycbz6oAClwRo8YTcY07l4y0Bzg-2SlfT4zD9gvgT2nI-M0qjTG-ibx3TfzI3H3QsMzag/exec",
    useMock: false as boolean | "auto",
    refreshIntervalMs: 30 * 1000, // 30 seconds
  },
  sheets: {
    membersSheetName: "Members",
    reportsSheetName: "Reports",
    // Optional: paste your Google Sheet ID here for reference / Apps Script setup
    spreadsheetId: "",
  },
  score: {
    perTask: 10,
    perLead: 1,
    perSale: 20,
  },
  status: {
    missionFinisher: { reportsRequired: 24 },
    growthLeader: { reportsRequired: 24, scoreRequired: 200 },
    missionChampion: { topRank: 10 },
  },
} as const;

export const shouldUseMock = () => {
  if (appConfig.api.useMock === true) return true;
  if (appConfig.api.useMock === false) return false;
  return !appConfig.api.url; // "auto"
};
