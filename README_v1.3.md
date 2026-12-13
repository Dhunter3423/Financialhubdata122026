# Therapy+ Financial Performance Tool, v1.3.3 (2026-12-13)

Copy these into the site's Git repo at the same paths, then push:

    build/index.html                 the page (replaces the current one)
    build/pdf.min.js                 PDF reader, loaded only when a PDF is dropped
    build/pdf.worker.min.js          its worker
    netlify/functions/weeks.mjs      new function: GET/PUT/DELETE /api/weeks (shared weekly KPI feed)

netlify.toml needs no change: it already publishes `build` and runs
`netlify/functions`. The new function uses the same Blobs store as months.mjs
("therapy-fin"), under the key "weeks".

## What is new

1. The trailing-months P&L export (13 month columns, no office columns) now
   loads. The review panel defaults to the newest month and the picker offers
   every month in the pack.
2. Drop the "COFK Weekly KPI Reporting" PDF (alone or with the P&Ls):
   - every week on it is saved to the site: therapy visits and billings by
     state, platform therapy visits, SBS billed hours, plus census, therapists
     and missed visits;
   - the Week over Week view lights up (Volume, Revenue, Revenue per visit);
   - monthly volume (state visits, Therapy visits, SBS hours) is filled from the
     weeks by weekday count when a month is fully covered, wherever Budget to
     Actuals did not supply it. Budget to Actuals wins when both are present.
3. "Remove KPI weeks" in the panel footer clears the weekly feed.
4. Drop several KPI PDFs at once or one at a time; weeks merge, and a week on
   two reports takes the newer report's figures. Each file is listed with the
   weeks it contributed, and a file that could not be read is named.
5. Week over Week has a "By week / By month" switch. By month sums the weeks
   into calendar months by weekday count; a month without all its weeks is
   marked * (partly covered).

## Check after deploy

- Badge reads Shared.
- https://therapyfinancialhub.netlify.app/api/weeks returns `{}` (not a 404).
- Drop the December 5 KPI PDF: review shows "12 weeks of KPI data, Sep 19 to
  Dec 5". Add them, open Week over Week.

## Notes

- A week runs Sunday to Saturday (week ending Saturday). A month's volume is the
  sum of its weeks weighted by how many of each week's weekdays fall in the
  month, so a week split across two months is shared between them.
- The KPI report carries no ABA figures, so ABA hours still need Budget to
  Actuals.
- Weekly "revenue" is the report's Total Billings for the week, not P&L revenue.
6. (v1.3.2) Dropping a KPI PDF on its own onto a month that is already on the
   site is a volume update: revenue, gross profit, net income and EBITDA are
   kept, visits and hours are filled in, and the button reads "Update volume
   for <month>". The "no figures found" warnings no longer appear for that case.
   A month with no P&L yet is not picked by default (it would show $0 revenue).
7. (v1.3.3) The page uses the full browser width (the 1500px cap is gone), and
   the header card has a "Dashboard Hub" button linking to
   https://operationsdashboardhub.netlify.app/.
