/**
 * Sanjalika & Mithun – RSVP → Google Sheet
 *
 * Setup:
 * 1. Open the sheet → Extensions → Apps Script, paste this whole file, Save.
 * 2. Deploy → New deployment → type "Web app"
 *      Execute as: Me      Who has access: Anyone
 * 3. Authorize, then copy the Web app URL (ends with /exec)
 *    and put it in src/googleSheets.ts (GOOGLE_SCRIPT_URL).
 */
const SPREADSHEET_ID = '1OIUHj6I1fB675gDaPCb7HOaQWF8G6NKqhZM-hTrv5k4';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Submitted At', 'Full Name', 'Number of Guests', 'Wishes'],
    row: (p) => [p.submittedAt ? new Date(p.submittedAt) : new Date(), p.fullName || '', Number(p.guests) || 1, p.wishes || ''],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const key = ((e && e.parameter && e.parameter.sheet) || '').toLowerCase();
    const config = SHEETS[key];
    if (!config) return json({ ok: false, error: 'Invalid sheet. Use rsvp.' });

    const payload = JSON.parse((e.parameter && e.parameter.payload) || '{}');
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(config.name) || ss.insertSheet(config.name);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(config.headers);
      sheet.getRange(1, 1, 1, config.headers.length).setFontWeight('bold').setBackground('#f3efe6');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow(config.row(payload));
    return json({ ok: true, sheet: config.name });
  } catch (err) {
    return json({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json({ ok: true, message: 'Sanjalika & Mithun RSVP endpoint is running.' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to create the sheets & test permissions. */
function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(SHEETS).forEach((k) => {
    const c = SHEETS[k];
    const sh = ss.getSheetByName(c.name) || ss.insertSheet(c.name);
    if (sh.getLastRow() === 0) {
      sh.appendRow(c.headers);
      sh.getRange(1, 1, 1, c.headers.length).setFontWeight('bold').setBackground('#f3efe6');
      sh.setFrozenRows(1);
    }
  });
}
