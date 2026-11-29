// Plak dit in Google Sheets via: Extensies -> Apps Script
// Implementeer daarna als Web-app (Uitvoeren als: Ikzelf, Toegang: Iedereen)

const SECRET_TOKEN = "verander-dit-token";
const SHEET_NAME = "Dashboard & Afvallen";

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function fmtDate(val, tz) {
  if (val instanceof Date) return Utilities.formatDate(val, tz, "yyyy-MM-dd");
  return String(val || "").trim();
}

function parseNum(val, isInt) {
  if (typeof val === "number") return isInt ? Math.round(val) : Number(val.toFixed(1));
  const s = String(val || "").replace(/[^\d.,-]/g, "");
  if (!s) return NaN;
  return isInt ? Number(s.replace(/[.,]/g, "")) : Number(s.replace(",", "."));
}

function doGet(e) {
  if (!e || e.parameter.token !== SECRET_TOKEN) {
    return jsonOut({ ok: false, error: "Ongeldig token" });
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  const tz = ss.getSpreadsheetTimeZone();
  const data = sheet.getRange(10, 2, 26, 9).getValues(); // B10:J35
  const weights = [];
  const macros = [];

  data.forEach((row) => {
    const wDate = fmtDate(row[0], tz); // B
    const wKg = parseNum(row[1], false); // C
    if (/^\d{4}-\d{2}-\d{2}$/.test(wDate) && !isNaN(wKg)) {
      weights.push({ date: wDate, kg: wKg });
    }
    const mDate = fmtDate(row[4], tz); // F
    const kcal = parseNum(row[5], true); // G
    const prot = parseNum(row[8], true); // J
    if (/^\d{4}-\d{2}-\d{2}$/.test(mDate) && (!isNaN(kcal) || !isNaN(prot))) {
      macros.push({
        date: mDate,
        kcal: isNaN(kcal) ? "" : String(kcal),
        protein: isNaN(prot) ? "" : String(prot)
      });
    }
  });

  return jsonOut({ ok: true, weights, macros });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || "{}");
    if (body.token !== SECRET_TOKEN) {
      return jsonOut({ ok: false, error: "Ongeldig token" });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    const tz = ss.getSpreadsheetTimeZone();

    if (body.type === "weight") {
      const targetRow = findOrAllocRow(sheet, 2, body.date, tz);
      sheet.getRange(targetRow, 2).setValue(body.date);
      sheet.getRange(targetRow, 3).setValue(Number(body.kg));
      return jsonOut({ ok: true });
    }

    if (body.type === "macros") {
      const targetRow = findOrAllocRow(sheet, 6, body.date, tz);
      sheet.getRange(targetRow, 6).setValue(body.date);
      if (body.kcal !== "" && body.kcal !== undefined) {
        sheet.getRange(targetRow, 7).setValue(Number(body.kcal));
      }
      if (body.protein !== "" && body.protein !== undefined) {
        sheet.getRange(targetRow, 10).setValue(Number(body.protein));
      }
      return jsonOut({ ok: true });
    }

    return jsonOut({ ok: false, error: "Onbekend type" });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function findOrAllocRow(sheet, dateCol, dateStr, tz) {
  const vals = sheet.getRange(10, dateCol, 26, 1).getValues();
  let firstEmpty = -1;
  for (let i = 0; i < vals.length; i++) {
    const d = fmtDate(vals[i][0], tz);
    if (d === dateStr) return 10 + i;
    if (!d && firstEmpty === -1) firstEmpty = 10 + i;
  }
  if (firstEmpty !== -1) return firstEmpty;
  sheet.insertRowBefore(36);
  return 36;
}
