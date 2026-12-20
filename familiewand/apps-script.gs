// Familiewand sync. Plak in Google Sheets via: Extensies -> Apps Script.
// Implementeer als Web-app (Uitvoeren als: Ikzelf, Toegang: Iedereen).
const SECRET_TOKEN = "verander-dit-token";
const SHEET_NAME = "Familiewand";
const COLLECTIONS = ["members", "events", "shopping", "tasks", "chores", "notes"];

function jsonOut(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) { sh = ss.insertSheet(SHEET_NAME); sh.getRange(1, 1, 1, 2).setValues([["collectie", "json"]]); }
  return sh;
}
function readAll_(sh) {
  const out = {};
  COLLECTIONS.forEach(c => out[c] = []);
  sh.getDataRange().getValues().slice(1).forEach(r => {
    if (COLLECTIONS.indexOf(r[0]) >= 0) { try { out[r[0]] = JSON.parse(r[1] || "[]"); } catch (e) {} }
  });
  return out;
}
function merge_(a, b) { // laatste wijziging wint per item-id
  const m = {};
  (a || []).concat(b || []).forEach(i => { if (!m[i.id] || (i.u || 0) > (m[i.id].u || 0)) m[i.id] = i; });
  return Object.keys(m).map(k => m[k]);
}
function doGet(e) {
  if (!e || e.parameter.token !== SECRET_TOKEN) return jsonOut({ ok: false, error: "Ongeldig token" });
  return jsonOut({ ok: true, data: readAll_(sheet_()) });
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (body.token !== SECRET_TOKEN) return jsonOut({ ok: false, error: "Ongeldig token" });
    const sh = sheet_();
    const cur = readAll_(sh);
    const merged = {};
    COLLECTIONS.forEach(c => merged[c] = merge_(cur[c], (body.data || {})[c]));
    sh.clearContents();
    sh.getRange(1, 1, 1, 2).setValues([["collectie", "json"]]);
    sh.getRange(2, 1, COLLECTIONS.length, 2).setValues(COLLECTIONS.map(c => [c, JSON.stringify(merged[c])]));
    return jsonOut({ ok: true, data: merged });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}
