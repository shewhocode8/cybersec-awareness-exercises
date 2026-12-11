/**
 * Cybersecurity Awareness & Secure IT Practices — Google Sheets Collector
 * Deploy as Web App: Execute as "Me" | Who has access: "Anyone"
 * Note: If your company Google Workspace disables "Anyone" access,
 * host the Sheet & Apps Script on a personal @gmail.com account.
 */

var SHEET_TABS = {
  A: {
    name: 'Exercise_A_Phishing',
    headers: ['Timestamp', 'Group / Team', 'First Name', 'Last Name', 'Position', 'Department', 'Email Address', 'Score', 'Max Score', 'Percentage', 'Summary', 'Item Check Details', 'Source']
  },
  B: {
    name: 'Exercise_B_Allowed',
    headers: ['Timestamp', 'Group / Team', 'First Name', 'Last Name', 'Position', 'Department', 'Email Address', 'Score', 'Max Score', 'Percentage', 'Summary', 'Scenario Check Details', 'Source']
  },
  C: {
    name: 'Exercise_C_Tabletop',
    headers: ['Timestamp', 'Group / Team', 'First Name', 'Last Name', 'Position', 'Department', 'Email Address', 'Score', 'Max Score', 'Percentage', 'Summary', 'Stage & Debrief Details', 'Source']
  },
  D: {
    name: 'Exercise_D_Assessment',
    headers: ['Timestamp', 'First Name', 'Last Name', 'Position', 'Department', 'Email Address', 'IT Role', 'Score', 'Max Score', 'Percentage', 'Topic Mastery', 'Question Breakdown', 'Source']
  }
};

var OPTIONAL_SPREADSHEET_ID = '1iln_DNDUvsLZqM8wM7V9ZI0XDJE70zSKY8dywnfuuoM'; // Optional: paste your Sheet ID if using a standalone script

function getTargetSpreadsheet_() {
  if (OPTIONAL_SPREADSHEET_ID) {
    return SpreadsheetApp.openById(OPTIONAL_SPREADSHEET_ID);
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;

  var props = PropertiesService.getScriptProperties();
  var savedId = props.getProperty('TARGET_SHEET_ID');
  if (savedId) {
    try {
      return SpreadsheetApp.openById(savedId);
    } catch (err) {
      // Previously linked spreadsheet missing — recreate below
    }
  }
  ss = SpreadsheetApp.create('Cybersecurity Training Results');
  props.setProperty('TARGET_SHEET_ID', ss.getId());
  return ss;
}

function getOrCreateTab_(ss, key) {
  var cfg = SHEET_TABS[key];
  if (!cfg) throw new Error('Unknown exercise key: ' + key);
  var sheet = ss.getSheetByName(cfg.name);
  if (!sheet) {
    sheet = ss.insertSheet(cfg.name);
    sheet.appendRow(cfg.headers);
    sheet.getRange(1, 1, 1, cfg.headers.length).setFontWeight('bold').setBackground('#0F2744').setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
    return sheet;
  }
  var lastRow = sheet.getLastRow();
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var existingHeaders = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  if (existingHeaders.indexOf('Email Address') === -1 && lastRow <= 2) {
    var canUpgrade = lastRow <= 1 || String(sheet.getRange(2, 2).getValue()).indexOf('Connection Test') !== -1;
    if (canUpgrade) {
      sheet.clear();
      sheet.appendRow(cfg.headers);
      sheet.getRange(1, 1, 1, cfg.headers.length).setFontWeight('bold').setBackground('#0F2744').setFontColor('#FFFFFF');
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function jsonOrJsonpResponse_(payloadObj, e) {
  var jsonStr = JSON.stringify(payloadObj);
  var cb = (e && e.parameter && e.parameter.callback) ? String(e.parameter.callback) : '';
  if (cb && /^[a-zA-Z_$][0-9a-zA-Z_$.]{0,60}$/.test(cb)) {
    return ContentService
      .createTextOutput(cb + '(' + jsonStr + ');')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(jsonStr)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(raw);
    var ex = String(data.exercise || '').toUpperCase();
    var ss = getTargetSpreadsheet_();
    var sheet = getOrCreateTab_(ss, ex);
    var now = new Date();
    var headers = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
    var hasIdentityCols = headers.indexOf('Email Address') !== -1;

    if (!hasIdentityCols) {
      var displayName = [data.firstName, data.lastName].filter(Boolean).join(' ') || data.respondentName || 'Participant';
      var meta = [data.position, data.department, data.email].filter(Boolean).join(' · ');
      if (ex === 'D') {
        sheet.appendRow([
          now,
          displayName,
          [data.role, meta].filter(Boolean).join(' — '),
          Number(data.score || 0),
          Number(data.maxScore || 0),
          Number(data.percentage || 0) + '%',
          data.summary || '',
          data.details || '',
          data.source || 'github-pages'
        ]);
      } else {
        sheet.appendRow([
          now,
          (data.respondentName ? data.respondentName + ' — ' : '') + displayName + (meta ? ' (' + meta + ')' : ''),
          Number(data.score || 0),
          Number(data.maxScore || 0),
          Number(data.percentage || 0) + '%',
          data.summary || '',
          data.details || '',
          data.source || 'github-pages'
        ]);
      }
    } else if (ex === 'D') {
      sheet.appendRow([
        now,
        data.firstName || '',
        data.lastName || '',
        data.position || '',
        data.department || '',
        data.email || '',
        data.role || '',
        Number(data.score || 0),
        Number(data.maxScore || 0),
        Number(data.percentage || 0) + '%',
        data.summary || '',
        data.details || '',
        data.source || 'github-pages'
      ]);
    } else {
      sheet.appendRow([
        now,
        data.respondentName || 'Group',
        data.firstName || '',
        data.lastName || '',
        data.position || '',
        data.department || '',
        data.email || '',
        Number(data.score || 0),
        Number(data.maxScore || 0),
        Number(data.percentage || 0) + '%',
        data.summary || '',
        data.details || '',
        data.source || 'github-pages'
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, exercise: ex }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function colIndex_(headers, candidates) {
  for (var i = 0; i < candidates.length; i++) {
    var idx = headers.indexOf(candidates[i]);
    if (idx !== -1) return idx;
  }
  return -1;
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : 'ping';
    var ss = getTargetSpreadsheet_();
    if (action === 'ping') {
      return jsonOrJsonpResponse_({ ok: true, status: 'ready', sheetUrl: ss.getUrl() }, e);
    }

    var result = { A: [], B: [], C: [], D: [] };

    Object.keys(SHEET_TABS).forEach(function (key) {
      var cfg = SHEET_TABS[key];
      var sheet = ss.getSheetByName(cfg.name);
      if (!sheet) return;
      var values = sheet.getDataRange().getValues();
      if (values.length < 2) return;
      var hdr = values[0].map(function (h) { return String(h).trim(); });

      var iTs = colIndex_(hdr, ['Timestamp']);
      var iGroup = colIndex_(hdr, ['Group / Team', 'Group Name', 'Team Name', 'Participant Name']);
      var iFirst = colIndex_(hdr, ['First Name']);
      var iLast = colIndex_(hdr, ['Last Name']);
      var iPos = colIndex_(hdr, ['Position']);
      var iDept = colIndex_(hdr, ['Department']);
      var iEmail = colIndex_(hdr, ['Email Address']);
      var iRole = colIndex_(hdr, ['IT Role']);
      var iScore = colIndex_(hdr, ['Score']);
      var iMax = colIndex_(hdr, ['Max Score']);
      var iPct = colIndex_(hdr, ['Percentage']);
      var iSum = colIndex_(hdr, ['Summary', 'Topic Mastery']);
      var iDet = colIndex_(hdr, ['Item Check Details', 'Scenario Check Details', 'Stage & Debrief Details', 'Question Breakdown', 'Details']);

      for (var i = 1; i < values.length; i++) {
        var row = values[i];
        var fn = iFirst >= 0 ? String(row[iFirst] || '') : '';
        var ln = iLast >= 0 ? String(row[iLast] || '') : '';
        var grp = iGroup >= 0 ? String(row[iGroup] || '') : '';
        result[key].push({
          timestamp: iTs >= 0 ? String(row[iTs]) : '',
          respondent: grp || ([fn, ln].filter(Boolean).join(' ') || 'Participant'),
          firstName: fn,
          lastName: ln,
          position: iPos >= 0 ? String(row[iPos] || '') : '',
          department: iDept >= 0 ? String(row[iDept] || '') : '',
          email: iEmail >= 0 ? String(row[iEmail] || '') : '',
          role: iRole >= 0 ? String(row[iRole] || '') : '',
          score: iScore >= 0 ? Number(row[iScore] || 0) : 0,
          maxScore: iMax >= 0 ? Number(row[iMax] || 0) : 0,
          percentage: iPct >= 0 ? (parseInt(String(row[iPct] || '0'), 10) || 0) : 0,
          summary: iSum >= 0 ? String(row[iSum] || '') : '',
          details: iDet >= 0 ? String(row[iDet] || '') : ''
        });
      }
    });

    return jsonOrJsonpResponse_({ ok: true, data: result, sheetUrl: ss.getUrl() }, e);
  } catch (err) {
    return jsonOrJsonpResponse_({ ok: false, error: String(err) }, e);
  }
}
