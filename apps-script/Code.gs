/**
 * July Customer Mission — Google Apps Script Web App
 * Maharashtra Business Growth Movement
 *
 * Reads from Google Sheets (supporting various sheet names like Members and Reports).
 * Maps Google Form column headers → normalized API field names consumed by the dashboard.
 *
 * SETUP & RUN:
 * 1. Open your Google Sheet.
 * 2. Extensions → Apps Script → paste this file → Save.
 * 3. In the toolbar, select "setupFormsAndSheet" from the dropdown and click "Run".
 * 4. Authorize the permissions. Google Forms will be created in your Drive and linked to this Sheet!
 * 5. Check the Apps Script "Execution log" at the bottom to get your Form Links.
 * 6. Deploy → New deployment → Type: Web app · Execute as: Me · Access: Anyone.
 * 7. Copy the Web app URL and paste it into src/config/app.ts under api.url.
 */

const MEMBERS_SHEET_PREF = "Members";
const REPORTS_SHEET_PREF = "Reports";

const SCORE = { task: 10, lead: 1, sale: 20 };
const STATUS_RULES = {
  finisher: { reports: 24 },
  growth: { reports: 24, score: 200 },
  championTop: 10,
};

// ── Column name mappings ────────────────────────────────────────────────────
// Maps actual Google Form header text → normalized field name used by the dashboard.
// Add / adjust entries here if the form question text changes.

function normalizeMemberRow(raw) {
  return {
    timestamp: findKey(raw, ["Timestamp", "timestamp", "वेळ"]) || "",
    name: findKey(raw, ["Full Name", "Name", "नाम", "नाव", "name"]) || "",
    mobile: String(findKey(raw, ["Mobile Number", "Mobile", "Number", "मोबाईल", "mobile"]) || "").trim(),
    city: findKey(raw, ["City", "city", "शहर"]) || "",
    business_name: findKey(raw, ["Business Name", "business_name", "व्यवसाय"]) || "",
    business_category: findKey(raw, ["Business Category", "business_category", "वर्ग", "श्रेणी"]) || "",
    revenue: findKey(raw, ["Revenue", "revenue", "उत्पन्न"]) || "",
    challenge: findKey(raw, ["Business Challenge", "Challenge", "challenge", "अडचण"]) || "",
    daily_commitment: findKey(raw, ["पुढील 30 दिवस", "Daily Commitment", "daily_commitment", "कमिटमेंट"]) || "",
    daily_reporting: findKey(raw, ["दररोज Reporting Form", "Daily Reporting", "daily_reporting", "रिपोर्टिंग"]) || "",
    reason: findKey(raw, ["July Customer Mission मध्ये का", "Reason", "reason", "कारण"]) || "",
    agreement: findKey(raw, ["जबाबदारी स्वीकारतो", "Agreement", "agreement", "मान्य"]) || "",
  };
}

function normalizeReportRow(raw) {
  const missionDayRaw = findKey(raw, ["Mission Day", "mission_day", "Day", "दिवस"]) || "";
  // Handle "DAY 1", "Day 1", "1", 1 etc.
  const missionDay = parseMissionDay(missionDayRaw);

  const taskRaw = findKey(raw, ["Task Completed?", "task_completed", "Task", "काम"]) || "";
  const taskDone =
    taskRaw === true ||
    taskRaw === 1 ||
    String(taskRaw).trim().toLowerCase() === "yes" ||
    String(taskRaw).trim().toUpperCase() === "TRUE";

  return {
    timestamp: findKey(raw, ["Timestamp", "timestamp", "वेळ"]) || "",
    name: findKey(raw, ["Full Name", "Name", "नाम", "नाव", "name"]) || "",
    mobile: String(findKey(raw, ["Mobile Number", "Mobile", "Number", "मोबाईल", "mobile"]) || "").trim(),
    mission_day: missionDay,
    task_completed: taskDone,
    leads: Number(findKey(raw, ["Leads Generated Today", "Leads", "leads", "लेड्स"]) || 0),
    sales: Number(findKey(raw, ["Sales Generated Today", "Sales", "sales", "विक्री"]) || 0),
    learning: findKey(raw, ["Today's Biggest Learning", "Learning", "learning", "शिकलो"]) || "",
    question: findKey(raw, ["Any Question", "question", "प्रश्न"]) || "",
    achievement: findKey(raw, ["Achievement", "Business Result", "achievement", "यश"]) || "",
  };
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function parseMissionDay(val) {
  if (typeof val === "number") return val;
  const s = String(val)
    .trim()
    .replace(/^DAY\s*/i, "");
  const n = parseInt(s, 10);
  return isNaN(n) ? 0 : n;
}

// Case-insensitive substring search for keys
function findKey(obj, candidates) {
  var keys = Object.keys(obj);
  for (var i = 0; i < candidates.length; i++) {
    var candidate = candidates[i].toLowerCase();
    for (var j = 0; j < keys.length; j++) {
      if (keys[j].toLowerCase().indexOf(candidate) !== -1) {
        return obj[keys[j]];
      }
    }
  }
  return undefined;
}

// Robust sheet resolution
function getSheetObject(name) {
  var active = SpreadsheetApp.getActive();
  if (!active) return null;
  
  var sh = active.getSheetByName(name);
  if (sh) return sh;

  // Fallbacks for Members / REG_RAW
  if (name === MEMBERS_SHEET_PREF || name === "Members" || name === "REG_RAW") {
    sh = active.getSheetByName("Members") || 
         active.getSheetByName("REG_RAW") || 
         active.getSheetByName("Form Responses 1") || 
         active.getSheetByName("Form Responses 2") ||
         active.getSheetByName("Form Responses 3") ||
         active.getSheetByName("फॉर्मचे प्रतिसाद 1") ||
         active.getSheetByName("फॉर्मचे प्रतिसाद 2");
    if (sh) return sh;
  }

  // Fallbacks for Reports / REP_RAW
  if (name === REPORTS_SHEET_PREF || name === "Reports" || name === "REP_RAW") {
    sh = active.getSheetByName("Reports") || 
         active.getSheetByName("REP_RAW") || 
         active.getSheetByName("Form Responses 2") || 
         active.getSheetByName("Form Responses 1") ||
         active.getSheetByName("Form Responses 3") ||
         active.getSheetByName("फॉर्मचे प्रतिसाद 2") ||
         active.getSheetByName("फॉर्मचे प्रतिसाद 1");
    if (sh) return sh;
  }

  // Case-insensitive fallback
  var sheets = active.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    var sName = sheets[i].getName().toLowerCase();
    if (name === MEMBERS_SHEET_PREF || name === "Members" || name === "REG_RAW") {
      if (sName.indexOf("member") !== -1 || sName.indexOf("reg") !== -1 || sName.indexOf("प्रतिसाद 1") !== -1) {
        return sheets[i];
      }
    }
    if (name === REPORTS_SHEET_PREF || name === "Reports" || name === "REP_RAW") {
      if (sName.indexOf("report") !== -1 || sName.indexOf("rep") !== -1 || sName.indexOf("प्रतिसाद 2") !== -1) {
        return sheets[i];
      }
    }
  }

  return null;
}

// ── Sheet reader ─────────────────────────────────────────────────────────────

function readSheet(name) {
  var sh = getSheetObject(name);
  if (!sh) return [];
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0].map(function (h) {
    return String(h).trim();
  });
  return values
    .slice(1)
    .filter(function (row) {
      return row.some(function (c) {
        return c !== "" && c !== null;
      });
    })
    .map(function (row) {
      var o = {};
      headers.forEach(function (h, i) {
        if (row[i] instanceof Date) {
          o[h] = row[i].toISOString();
        } else {
          o[h] = row[i];
        }
      });
      return o;
    });
}

function readMembers() {
  return readSheet(MEMBERS_SHEET_PREF).map(normalizeMemberRow);
}

function readReports() {
  return readSheet(REPORTS_SHEET_PREF).map(normalizeReportRow);
}

// ── Endpoints ────────────────────────────────────────────────────────────────

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || "all";
  try {
    var payload;
    switch (action) {
      case "members":
        payload = { members: readMembers() };
        break;
      case "reports":
        payload = { reports: readReports() };
        break;
      case "leaderboard":
        payload = { leaderboard: buildLeaderboard() };
        break;
      case "stats":
        payload = { stats: buildStats() };
        break;
      case "all":
      default:
        payload = { members: readMembers(), reports: readReports() };
    }
    return jsonResponse(payload);
  } catch (err) {
    return jsonResponse({ error: String(err) });
  }
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var sheetName = body.sheet === "Reports" ? REPORTS_SHEET_PREF : MEMBERS_SHEET_PREF;
    appendRow(sheetName, body.data || {});
    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ error: String(err) });
  }
}

function appendRow(sheetName, data) {
  var sh = getSheetObject(sheetName);
  if (!sh) throw new Error("Sheet not found: " + sheetName);
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var row = headers.map(function (h) {
    if (h === "Timestamp" && !data[h]) return new Date();
    return data[h] !== undefined ? data[h] : "";
  });
  sh.appendRow(row);
}

// ── Leaderboard & stats ──────────────────────────────────────────────────────

function buildLeaderboard() {
  var members = readMembers();
  var reports = readReports();
  var map = {};

  members.forEach(function (m) {
    if (!m.mobile) return; // Skip invalid entries
    map[m.mobile] = {
      name: m.name,
      mobile: m.mobile,
      city: m.city,
      reports: 0,
      leads: 0,
      sales: 0,
      score: 0,
      status: "Inactive",
    };
  });

  reports.forEach(function (r) {
    if (!r.mobile) return;
    var e = map[r.mobile];
    if (!e) return;
    e.reports += 1;
    e.leads += r.leads;
    e.sales += r.sales;
    e.score += (r.task_completed ? SCORE.task : 0) + r.leads * SCORE.lead + r.sales * SCORE.sale;
  });

  var list = Object.values(map).sort(function (a, b) {
    return b.score - a.score;
  });
  list.forEach(function (e, i) {
    e.rank = i + 1;
    if (i < STATUS_RULES.championTop && e.reports > 0) e.status = "Mission Champion";
    else if (e.reports >= STATUS_RULES.growth.reports && e.score >= STATUS_RULES.growth.score)
      e.status = "Growth Leader";
    else if (e.reports >= STATUS_RULES.finisher.reports) e.status = "Mission Finisher";
    else if (e.reports > 0) e.status = "Active";
  });
  return list;
}

function buildStats() {
  var members = readMembers();
  var reports = readReports();
  var board = buildLeaderboard();
  return {
    totalRegistrations: members.length,
    activeMembers: board.filter(function (b) {
      return b.reports > 0;
    }).length,
    totalReports: reports.length,
    totalLeads: reports.reduce(function (s, r) {
      return s + r.leads;
    }, 0),
    totalSales: reports.reduce(function (s, r) {
      return s + r.sales;
    }, 0),
    missionFinishers: board.filter(function (b) {
      return ["Mission Finisher", "Growth Leader", "Mission Champion"].indexOf(b.status) !== -1;
    }).length,
    growthLeaders: board.filter(function (b) {
      return ["Growth Leader", "Mission Champion"].indexOf(b.status) !== -1;
    }).length,
  };
}

function jsonResponse(obj) {
  var out = ContentService.createTextOutput(JSON.stringify(obj));
  out.setMimeType(ContentService.MimeType.JSON);
  return out;
}

// ── Auto-setup Forms and Sheet Linkage ───────────────────────────────────────

function setupFormsAndSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ssId = ss.getId();

  // 1. Create Registration Form
  var regForm = FormApp.create("July Customer Mission Registration Form");
  regForm.setDescription("Please complete the form below to register for the July Customer Mission.");
  
  regForm.addTextItem().setTitle("Full Name").setRequired(true);
  regForm.addTextItem().setTitle("Mobile Number").setRequired(true);
  regForm.addTextItem().setTitle("City").setRequired(true);
  regForm.addTextItem().setTitle("Business Name").setRequired(true);
  regForm.addTextItem().setTitle("Business Category").setRequired(true);
  
  regForm.addMultipleChoiceItem()
    .setTitle("Current Monthly Revenue")
    .setChoiceValues(["Below 50,000 INR", "50,000 - 1 Lakh INR", "1 Lakh - 3 Lakh INR", "3 Lakh - 10 Lakh INR", "10 Lakh+ INR"])
    .setRequired(true);
    
  regForm.addMultipleChoiceItem()
    .setTitle("सध्या तुमची सर्वात मोठी Business Challenge कोणती आहे?")
    .setChoiceValues([
      "Customers मिळत नाहीत",
      "Leads मिळतात पण Sales होत नाही",
      "Follow-up होत नाही",
      "Content मधून Result मिळत नाही",
      "Referral मिळत नाहीत",
      "Team Manage होत नाही",
      "Revenue Stable नाही"
    ])
    .setRequired(true);

  regForm.addMultipleChoiceItem()
    .setTitle("पुढील 30 दिवस दररोज 10-15 मिनिटे Mission साठी देऊ शकता का?")
    .setChoiceValues(["YES", "NO"])
    .setRequired(true);

  regForm.addMultipleChoiceItem()
    .setTitle("दररोज Reporting Form भरायला तयार आहात का?")
    .setChoiceValues(["YES", "NO"])
    .setRequired(true);

  regForm.addParagraphTextItem()
    .setTitle("तुम्ही July Customer Mission मध्ये का सहभागी होत आहात?")
    .setRequired(false);

  regForm.addMultipleChoiceItem()
    .setTitle("मी July Customer Mission मध्ये सहभागी होण्यास तयार आहे आणि पुढील 30 दिवस Action घेण्याची जबाबदारी स्वीकारतो.")
    .setChoiceValues(["YES"])
    .setRequired(true);

  // Link Registration Form to Spreadsheet
  regForm.setDestination(FormApp.DestinationType.SPREADSHEET, ssId);

  // 2. Create Daily Reporting Form
  var repForm = FormApp.create("July Customer Mission - Daily Reporting Form");
  repForm.setDescription("Daily progress tracking for the July customer outreach mission.");

  repForm.addTextItem().setTitle("Full Name").setRequired(true);
  repForm.addTextItem().setTitle("Mobile Number").setRequired(true);
  repForm.addTextItem().setTitle("Mission Day").setRequired(true);
  
  repForm.addMultipleChoiceItem()
    .setTitle("Task Completed?")
    .setChoiceValues(["Yes", "No"])
    .setRequired(true);

  repForm.addTextItem().setTitle("Leads Generated Today").setRequired(false);
  repForm.addTextItem().setTitle("Sales Generated Today").setRequired(false);
  repForm.addParagraphTextItem().setTitle("Today's Biggest Learning").setRequired(false);
  repForm.addParagraphTextItem().setTitle("Any Question or Bottleneck?").setRequired(false);
  repForm.addParagraphTextItem().setTitle("🚀 अलीकडचा Business Result किंवा Achievement Share करा.").setRequired(false);

  // Link Daily Reporting Form to Spreadsheet
  repForm.setDestination(FormApp.DestinationType.SPREADSHEET, ssId);

  // Sleep to let Google Sheets create the sheets
  Utilities.sleep(5000);

  // Now find the newly created Form Responses sheets and rename them to Members and Reports
  var sheets = ss.getSheets();
  var renamedReg = false;
  var renamedRep = false;

  for (var i = 0; i < sheets.length; i++) {
    var sheet = sheets[i];
    var formUrl = sheet.getFormUrl();
    if (formUrl) {
      if (formUrl.indexOf(regForm.getId()) !== -1) {
        var existingMembers = ss.getSheetByName("Members");
        if (existingMembers && existingMembers.getName() !== sheet.getName()) {
          existingMembers.setName("Members_Old_" + new Date().getTime());
        }
        sheet.setName("Members");
        renamedReg = true;
      } else if (formUrl.indexOf(repForm.getId()) !== -1) {
        var existingReports = ss.getSheetByName("Reports");
        if (existingReports && existingReports.getName() !== sheet.getName()) {
          existingReports.setName("Reports_Old_" + new Date().getTime());
        }
        sheet.setName("Reports");
        renamedRep = true;
      }
    }
  }

  Logger.log("=== SETUP COMPLETE ===");
  Logger.log("1. Registration Form (Edit Link): " + regForm.getEditUrl());
  Logger.log("   Registration Form (Published Link): " + regForm.getPublishedUrl());
  Logger.log("2. Daily Reporting Form (Edit Link): " + repForm.getEditUrl());
  Logger.log("   Daily Reporting Form (Published Link): " + repForm.getPublishedUrl());
  Logger.log("Renamed Registration responses tab to 'Members': " + renamedReg);
  Logger.log("Renamed Daily Reporting responses tab to 'Reports': " + renamedRep);
}
