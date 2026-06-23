# July Customer Mission — Setup Guide

Maharashtra Business Growth Movement · Dashboard

## 1. Connect to your data (5 minutes)

1. Open your Google Sheet. Ensure two tabs exist with these exact names and headers (matching your Google Forms):

   **Members** (Registration Form)
   `timestamp | name | mobile | city | business_name | business_category | revenue | challenge | daily_commitment | daily_reporting | reason | agreement`

   **Reports** (Daily Reporting Form)
   `timestamp | name | mobile | mission_day | task_completed | leads | sales | learning | question | achievement`

   **Form question → column mapping**

   _Registration Form:_
   - Full Name → `name`
   - Mobile Number → `mobile`
   - City → `city`
   - Business Name → `business_name`
   - Business Category → `business_category`
   - Current Monthly Revenue → `revenue`
   - सध्या तुमची सर्वात मोठी Business Challenge → `challenge`
   - पुढील 30 दिवस दररोज 10-15 मिनिटे... → `daily_commitment`
   - दररोज Reporting Form भरायला तयार आहात का? → `daily_reporting`
   - तुम्ही July Customer Mission मध्ये का सहभागी होत आहात? → `reason`
   - मी ... जबाबदारी स्वीकारतो (YES) → `agreement`

   _Daily Reporting Form:_
   - Full Name → `name`
   - Mobile Number → `mobile`
   - Mission Day → `mission_day`
   - Task Completed? (Yes/No) → `task_completed`
   - Leads Generated Today → `leads`
   - Sales Generated Today → `sales`
   - Today's Biggest Learning → `learning`
   - Any Question or Bottleneck? → `question`
   - 🚀 अलीकडचा Business Result किंवा Achievement → `achievement`

2. In the sheet: **Extensions → Apps Script**. Delete the placeholder code and paste the contents of [`apps-script/Code.gs`](./Code.gs). Save.

3. **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize the script when prompted.
5. Copy the **Web app URL**.

## 2. Wire the URL into the app

Open `src/config/app.ts` and set:

```ts
api: {
  url: "https://script.google.com/macros/s/XXXXX/exec",
  useMock: false, // or "auto" — auto switches off mock once url is set
  refreshIntervalMs: 5 * 60 * 1000,
},
```

That's it. The dashboard now reads live data from your Sheet.

## 3. Auto-saving form submissions

Easiest path: in each Google Form, click **Responses → Link to Sheets** and point it at the **Members** or **Reports** tab of the same spreadsheet. Apps Script picks it up automatically — no extra code.

For external POSTs (Zapier, app, webhooks), use:

```
POST  <your-web-app-url>
Content-Type: application/json
{ "sheet": "Reports", "data": { "name": "...", "mobile": "...", "mission_day": 5, ... } }
```

## 4. Endpoints exposed

| Endpoint                  | Returns                                  |
| ------------------------- | ---------------------------------------- |
| `?action=all` _(default)_ | `{ members, reports }`                   |
| `?action=members`         | `{ members }`                            |
| `?action=reports`         | `{ reports }`                            |
| `?action=leaderboard`     | `{ leaderboard }` (computed server-side) |
| `?action=stats`           | `{ stats }`                              |

## 5. Scoring & status rules

Defined in **both** `src/config/app.ts` (frontend) and `apps-script/Code.gs` (backend). Keep them in sync.

- Task completed: **+10**, Lead: **+1**, Sale: **+20**
- Mission Finisher: 24 reports
- Growth Leader: 24 reports AND score ≥ 200
- Mission Champion: top 10 by score
