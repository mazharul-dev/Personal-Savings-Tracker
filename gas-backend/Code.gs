/**
 * Uttoron 2027 — Backend API (gas-backend/Code.gs)
 * Aligned with Monthly Member Payment & Winner Management System (1).xlsx
 * Database: Google Sheets (ID: 1N1_SqWiGk37bboHoYbDAwmTYLr05Xe7rK6Sri6L3hi8)
 */

const CONFIG = {
  APP_NAME: "Uttoron 2027",
  TIMEZONE: "Asia/Dhaka",
  SPREADSHEET_ID: "1N1_SqWiGk37bboHoYbDAwmTYLr05Xe7rK6Sri6L3hi8",
  DEFAULT_UNIT_PRICE: 2500,
  REQUIRED_SHEETS: [
    "Members",
    "Monthly_Records",
    "Payments",
    "Winners",
    "Settings",
    "Admins",
    "Activity_Logs"
  ]
};

const SESSION_TTL_SECONDS = 3600 * 4;
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_SECONDS = 900;

const INITIAL_MEMBERS = [
  ['M001', 'সুজন ভাই', 1], ['M002', 'জসিম ভাই', 4], ['M003', 'রাংসা ভাই', 2],
  ['M004', 'নাজমুল ভাই', 2], ['M005', 'শাহেদ ভাই', 1], ['M006', 'আসাদ ভাই', 1],
  ['M007', 'মেহেদী ভাই', 2], ['M008', 'মাজহার ভাই', 7], ['M009', 'কাজল ভাই', 1],
  ['M010', 'কায়সার ভাই', 1], ['M011', 'পিয়াস ভাই', 1], ['M012', 'আতিক ভাই', 2],
  ['M013', 'পঙ্কজ ভাই', 1], ['M014', 'মোতাসিম ভাই', 1], ['M015', 'সাঈদ ভাই', 1],
  ['M016', 'রুবাইয়েত ভাই', 2], ['M017', 'নাইমুল ভাই', 1], ['M018', 'রোমান ভাই', 1],
  ['M019', 'শান্ত ভাই', 1], ['M020', 'সবুজ ভাই', 1], ['M021', 'শাইখুল ভাই', 1],
  ['M022', 'মহাসিন ভাই', 1], ['M023', 'হিমেল ভাই', 2], ['M024', 'শাওন ভাই', 1],
  ['M025', 'সাইদুর ভাই', 3], ['M026', 'এহসান ভাই', 2], ['M027', 'মারুফ ভাই', 1],
  ['M028', 'সাকিব ভাই', 1], ['M029', 'মিজান ভাই', 1], ['M030', 'সাইফুল ভাই', 1]
];

function getSpreadsheet() {
  try {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  } catch (e) {
    return SpreadsheetApp.getActiveSpreadsheet();
  }
}

function resetDefaultAdmin() {
  const ss = getSpreadsheet();
  let a = ss.getSheetByName("Admins");
  if (!a) a = ss.insertSheet("Admins");
  else a.clearContents();
  a.appendRow(['ID', 'Username', 'FullName', 'Role', 'Salt', 'PasswordHash', 'Status', 'CreatedAt', 'LastLogin']);
  a.getRange(1, 1, 1, 9).setFontWeight('bold');
  const salt = generateRandomToken(16);
  a.appendRow(['ADM-001', 'admin', 'Administrator', 'Super Admin', salt, hashPassword('Admin@123', salt), 'Active', new Date().toISOString(), '']);
  CacheService.getScriptCache().remove('RL_admin');
}

function seedInitial30Members() {
  const ss = getSpreadsheet();
  let membersSheet = ss.getSheetByName("Members");
  if (!membersSheet) membersSheet = ss.insertSheet("Members");
  else membersSheet.clearContents();

  membersSheet.appendRow(['Member_ID', 'Member_Name', 'Quantity', 'Status', 'Created_At', 'Updated_At']);
  membersSheet.getRange(1, 1, 1, 6).setFontWeight('bold');
  const iso = new Date().toISOString();
  INITIAL_MEMBERS.forEach(item => {
    membersSheet.appendRow([item[0], item[1], item[2], 'Active', iso, iso]);
  });
}

function ensureDatabaseInitialized() {
  const ss = getSpreadsheet();
  if (!ss) throw new Error('Database spreadsheet not found.');

  if (!ss.getSheetByName("Members")) seedInitial30Members();

  const headersMap = {
    Monthly_Records: ['Record_ID', 'Year', 'Month', 'Member_ID', 'Member_Name', 'Quantity', 'Unit_Price', 'Total_Amount', 'Paid_Amount', 'Due_Amount', 'Payment_Status', 'Payment_Date', 'Last_Updated'],
    Payments: ['Transaction_ID', 'Record_ID', 'Year', 'Month', 'Member_ID', 'Member_Name', 'Payment_Amount', 'Payment_Date', 'Payment_Method', 'Reference_Number', 'Received_By', 'Remarks'],
    Winners: ['Winner_ID', 'Year', 'Month', 'Member_ID', 'Winner_Name', 'Winner_Photo_URL', 'Announcement_Date', 'Description', 'Publication_Status', 'Created_At'],
    Activity_Logs: ['ID', 'Timestamp', 'AdminUser', 'AdminRole', 'ActionType', 'Target', 'PreviousValue', 'UpdatedValue']
  };

  Object.keys(headersMap).forEach(name => {
    if (!ss.getSheetByName(name)) {
      const s = ss.insertSheet(name);
      s.appendRow(headersMap[name]);
      s.getRange(1, 1, 1, headersMap[name].length).setFontWeight('bold');
    }
  });

  if (!ss.getSheetByName("Settings")) {
    const s = ss.insertSheet("Settings");
    s.appendRow(['Setting', 'Value']);
    s.getRange(1, 1, 1, 2).setFontWeight('bold');
    [
      ['Unit_Price', String(CONFIG.DEFAULT_UNIT_PRICE)],
      ['orgName', 'উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারী-২০২৭'],
      ['orgSlogan', 'সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে'],
      ['Start_Month', '1'],
      ['Start_Year', '2027'],
      ['footerText', '© ২০২৭ উত্তরণ']
    ].forEach(row => s.appendRow(row));
  }

  const adminsSheet = ss.getSheetByName("Admins");
  if (!adminsSheet || adminsSheet.getLastRow() <= 1) {
    resetDefaultAdmin();
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    ensureDatabaseInitialized();
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || 'publicDashboard';
    if (action === 'publicDashboard') {
      return jsonResponse(getPublicDashboardData(parseInt(params.month || '1', 10), parseInt(params.year || '2027', 10)));
    }
    if (action === 'verifySession') return jsonResponse(verifyAdminSession(params.token || ''));
    return jsonResponse({ success: false, message: 'Unknown GET action.' });
  } catch (err) {
    return jsonResponse({ success: false, message: err.message || 'Server error' });
  }
}

function doPost(e) {
  try {
    ensureDatabaseInitialized();
    const body = e && e.postData && e.postData.contents ? JSON.parse(e.postData.contents) : {};
    const action = body.action;
    const token = body.token || '';
    const payload = body.payload || {};

    switch (action) {
      case 'login': return jsonResponse(loginAdmin(payload.username, payload.password));
      case 'logout': return jsonResponse(logoutAdmin(token));
      case 'getAdminData': return jsonResponse(getAdminPanelData(token, payload.month, payload.year));
      case 'saveMember': return jsonResponse(saveMember(token, payload));
      case 'savePayment': return jsonResponse(savePayment(token, payload));
      case 'saveWinners': return jsonResponse(saveWinners(token, payload));
      case 'saveSettings': return jsonResponse(saveSettings(token, payload));
      case 'saveAdminAccount': return jsonResponse(saveAdminAccount(token, payload));
      case 'exportBackup': return jsonResponse(exportBackupData(token));
      default: return jsonResponse({ success: false, message: 'Unknown POST action.' });
    }
  } catch (err) {
    return jsonResponse({ success: false, message: err.message || 'Server error' });
  }
}

function generateRandomToken(length) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let r = '';
  for (let i = 0; i < (length || 32); i++) r += chars.charAt(Math.floor(Math.random() * chars.length));
  return r;
}

function hashPassword(password, salt) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + ':' + password, Utilities.Charset.UTF_8);
  return digest.map(b => {
    const v = (b < 0 ? b + 256 : b).toString(16);
    return v.length === 1 ? '0' + v : v;
  }).join('');
}

function sanitizeInput(val) {
  return (val === null || val === undefined) ? '' : String(val).replace(/[<>]/g, '').trim();
}

function parseNumeric(val, fallback) {
  if (typeof val === 'number' && !isNaN(val)) return val;
  const cleaned = String(val || '').replace(/[^0-9.-]/g, '');
  const n = Number(cleaned);
  return (cleaned && !isNaN(n)) ? n : fallback;
}

function createSession(adminObj) {
  const token = generateRandomToken(40);
  const payload = { id: adminObj.id, username: adminObj.username, fullName: adminObj.fullName, role: adminObj.role, expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000 };
  CacheService.getScriptCache().put('SESSION_' + token, JSON.stringify(payload), SESSION_TTL_SECONDS);
  return { token, user: payload };
}

function validateSession(token) {
  if (!token) return null;
  const raw = CacheService.getScriptCache().get('SESSION_' + token);
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    if (Date.now() > s.expiresAt) { CacheService.getScriptCache().remove('SESSION_' + token); return null; }
    return s;
  } catch (e) { return null; }
}

function requireAuth(token, roles) {
  const s = validateSession(token);
  if (!s) throw new Error('UNAUTHORIZED: সেশন মেয়াদোত্তীর্ণ।');
  if (roles && roles.length && !roles.includes(s.role)) throw new Error('FORBIDDEN: অনুমতি নেই।');
  return s;
}

function logActivity(session, actionType, target, prevVal, updVal) {
  try {
    const sheet = getSpreadsheet().getSheetByName("Activity_Logs");
    sheet.appendRow(['LOG-' + Date.now().toString().slice(-6), new Date().toISOString(), session.username || 'system', session.role || 'System', actionType, target, String(prevVal || '-'), String(updVal || '-')]);
  } catch (e) {}
}

function normalizeMembers(rawMembers) {
  return rawMembers.map((m, idx) => ({
    ID: String(m.Member_ID || m.ID || m.id || ('M' + String(idx + 1).padStart(3, '0'))),
    Name: String(m.Member_Name || m.Name || m.name || '').trim(),
    Quantity: Math.max(1, parseNumeric(m.Quantity || m.quantity, 1)),
    Status: String(m.Status || m.status || 'Active').trim()
  })).filter(m => m.Name);
}

function getPublicDashboardData(month, year) {
  const settings = getSettingsMap();
  const unitPrice = parseNumeric(settings.Unit_Price || settings.defaultUnitPrice, CONFIG.DEFAULT_UNIT_PRICE);
  const members = normalizeMembers(readSheetObjects("Members")).filter(m => m.Status !== 'Inactive');

  const monthlyRows = readSheetObjects("Monthly_Records").filter(
    r => Number(r.Month) === Number(month) && Number(r.Year) === Number(year)
  );
  const recordMap = {};
  monthlyRows.forEach(r => { recordMap[String(r.Member_ID || r.MemberID || '')] = r; });

  const list = members.map(m => {
    const rec = recordMap[m.ID];
    const totalAmt = rec ? parseNumeric(rec.Total_Amount || rec.Amount, m.Quantity * unitPrice) : (m.Quantity * unitPrice);
    const st = (rec && (rec.Payment_Status === 'Paid' || rec.Status === 'Paid')) ? 'Paid' : 'Due';
    return { id: m.ID, name: m.Name, amount: totalAmt, status: st };
  }).sort((a, b) => (a.status === b.status ? String(a.id).localeCompare(String(b.id)) : a.status === 'Paid' ? -1 : 1));

  const winners = readSheetObjects("Winners")
    .filter(w => Number(w.Month) === Number(month) && Number(w.Year) === Number(year) && String(w.Publication_Status || 'Published') !== 'Unpublished')
    .slice(0, 4)
    .map(w => ({
      memberName: w.Winner_Name || w.MemberName || '',
      note: w.Description || w.Note || ''
    }));

  return { success: true, month: Number(month), year: Number(year), settings, payments: list, winners };
}

function loginAdmin(username, password) {
  const cleanUser = sanitizeInput(username).toLowerCase();
  const cleanPass = String(password || '').trim();
  const cache = CacheService.getScriptCache();
  const rlCount = parseInt(cache.get('RL_' + cleanUser) || '0', 10);
  if (rlCount >= MAX_LOGIN_ATTEMPTS) return { success: false, message: 'অনেকবার ভুল চেষ্টা। ১৫ মিনিট পর চেষ্টা করুন।' };

  const sheet = getSpreadsheet().getSheetByName("Admins");
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (String(row[1]).trim().toLowerCase() === cleanUser) {
      if (row[6] !== 'Active') return { success: false, message: 'অ্যাকাউন্ট নিষ্ক্রিয়।' };
      if (hashPassword(cleanPass, row[4]) === row[5]) {
        cache.remove('RL_' + cleanUser);
        sheet.getRange(i + 1, 9).setValue(new Date().toISOString());
        const u = { id: row[0], username: row[1], fullName: row[2], role: row[3] };
        const s = createSession(u);
        logActivity(u, 'LOGIN', 'Auth', '-', 'Logged in');
        return { success: true, token: s.token, user: s.user };
      }
      break;
    }
  }
  cache.put('RL_' + cleanUser, String(rlCount + 1), RATE_LIMIT_WINDOW_SECONDS);
  return { success: false, message: 'ভুল User ID বা Password।' };
}

function logoutAdmin(token) {
  if (token) CacheService.getScriptCache().remove('SESSION_' + token);
  return { success: true };
}

function verifyAdminSession(token) {
  const s = validateSession(token);
  return s ? { success: true, user: s } : { success: false };
}

function getAdminPanelData(token, month, year) {
  const session = requireAuth(token);
  const m = Number(month || 1);
  const y = Number(year || 2027);
  const settings = getSettingsMap();
  const members = normalizeMembers(readSheetObjects("Members"));
  const monthlyRows = readSheetObjects("Monthly_Records").filter(r => Number(r.Month) === m && Number(r.Year) === y);
  const payments = monthlyRows.map(r => ({
    MemberID: String(r.Member_ID || ''),
    Quantity: parseNumeric(r.Quantity, 1),
    UnitPrice: parseNumeric(r.Unit_Price, CONFIG.DEFAULT_UNIT_PRICE),
    Amount: parseNumeric(r.Total_Amount, 0),
    Status: r.Payment_Status === 'Paid' ? 'Paid' : 'Due'
  }));
  const winners = readSheetObjects("Winners")
    .filter(w => Number(w.Month) === m && Number(w.Year) === y)
    .slice(0, 4)
    .map(w => ({ memberName: w.Winner_Name || '', note: w.Description || '' }));
  const logs = readSheetObjects("Activity_Logs").sort((a, b) => new Date(b.Timestamp) - new Date(a.Timestamp)).slice(0, 150);
  const admins = (session.role === 'Super Admin' || session.role === 'Admin')
    ? readSheetObjects("Admins").map(a => ({ ID: a.ID, Username: a.Username, FullName: a.FullName, Role: a.Role, Status: a.Status }))
    : [];

  return { success: true, user: session, month: m, year: y, settings, members, payments, winners, admins, logs };
}

function saveMember(token, mData) {
  const session = requireAuth(token, ['Super Admin', 'Admin', 'Moderator']);
  const name = sanitizeInput(mData.name);
  const qty = Math.max(1, Number(mData.quantity || 1));
  const status = mData.status === 'Inactive' ? 'Inactive' : 'Active';
  const sheet = getSpreadsheet().getSheetByName("Members");
  const rows = sheet.getDataRange().getValues();
  const now = new Date().toISOString();

  if (mData.id) {
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === String(mData.id)) {
        sheet.getRange(i + 1, 2, 1, 3).setValues([[name, qty, status]]);
        sheet.getRange(i + 1, 6).setValue(now);
        logActivity(session, 'UPDATE_MEMBER', mData.id, rows[i][1], `${name} (Qty:${qty})`);
        return { success: true, message: 'সদস্য হালনাগাদ হয়েছে।' };
      }
    }
  }
  const newId = 'M' + String(rows.length).padStart(3, '0');
  sheet.appendRow([newId, name, qty, status, now, now]);
  logActivity(session, 'ADD_MEMBER', newId, '-', `${name} (Qty:${qty})`);
  return { success: true, message: 'নতুন সদস্য যুক্ত হয়েছে।' };
}

function savePayment(token, pData) {
  const session = requireAuth(token, ['Super Admin', 'Admin', 'Moderator']);
  const memberId = sanitizeInput(pData.memberId);
  const month = Number(pData.month);
  const year = Number(pData.year);
  const qty = Math.max(1, Number(pData.quantity || 1));
  const unit = Math.max(0, Number(pData.unitPrice || CONFIG.DEFAULT_UNIT_PRICE));
  const totalAmt = qty * unit;
  const status = pData.status === 'Paid' ? 'Paid' : 'Due';
  const paidAmt = status === 'Paid' ? totalAmt : 0;
  const dueAmt = status === 'Paid' ? 0 : totalAmt;
  const now = new Date().toISOString();
  const recId = `${year}-${String(month).padStart(2, '0')}-${memberId}`;

  const members = normalizeMembers(readSheetObjects("Members"));
  const mObj = members.find(m => m.ID === memberId);
  const memberName = mObj ? mObj.Name : memberId;

  const sheet = getSpreadsheet().getSheetByName("Monthly_Records");
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][3]) === memberId && Number(rows[i][2]) === month && Number(rows[i][1]) === year) {
      sheet.getRange(i + 1, 6, 1, 8).setValues([[qty, unit, totalAmt, paidAmt, dueAmt, status, status === 'Paid' ? now : '', now]]);
      logActivity(session, 'UPDATE_PAYMENT', recId, rows[i][10], `${totalAmt} (${status})`);
      return { success: true, message: 'পেমেন্ট হালনাগাদ হয়েছে।' };
    }
  }
  sheet.appendRow([recId, year, month, memberId, memberName, qty, unit, totalAmt, paidAmt, dueAmt, status, status === 'Paid' ? now : '', now]);
  logActivity(session, 'ADD_PAYMENT', recId, '-', `${totalAmt} (${status})`);
  return { success: true, message: 'পেমেন্ট সংরক্ষিত হয়েছে।' };
}

function saveWinners(token, payload) {
  const session = requireAuth(token, ['Super Admin', 'Admin']);
  const month = Number(payload.month);
  const year = Number(payload.year);
  const list = Array.isArray(payload.winners) ? payload.winners.slice(0, 4) : [];
  const sheet = getSpreadsheet().getSheetByName("Winners");
  const rows = sheet.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    if (Number(rows[i][1]) === year && Number(rows[i][2]) === month) sheet.deleteRow(i + 1);
  }
  const now = new Date().toISOString();
  list.forEach((w, idx) => {
    const name = sanitizeInput(w.memberName);
    if (name) {
      sheet.appendRow([`W-${year}-${month}-${idx + 1}`, year, month, '', name, '', now, sanitizeInput(w.note), 'Published', now]);
    }
  });
  logActivity(session, 'SAVE_WINNERS', `${month}/${year}`, '-', 'Updated winners');
  return { success: true, message: 'বিজয়ী তালিকা সংরক্ষিত হয়েছে।' };
}

function saveSettings(token, settingsObj) {
  const session = requireAuth(token, ['Super Admin', 'Admin']);
  const sheet = getSpreadsheet().getSheetByName("Settings");
  const rows = sheet.getDataRange().getValues();
  const keyMap = {};
  for (let i = 1; i < rows.length; i++) keyMap[rows[i][0]] = i + 1;
  Object.keys(settingsObj).forEach(k => {
    const v = sanitizeInput(settingsObj[k]);
    if (keyMap[k]) sheet.getRange(keyMap[k], 2).setValue(v);
    else sheet.appendRow([k, v]);
  });
  logActivity(session, 'UPDATE_SETTINGS', 'Settings', '-', 'Updated settings');
  return { success: true, message: 'সেটিংস সংরক্ষিত হয়েছে।' };
}

function saveAdminAccount(token, adminData) {
  const session = requireAuth(token, ['Super Admin']);
  const username = sanitizeInput(adminData.username).toLowerCase();
  const fullName = sanitizeInput(adminData.fullName);
  const role = ['Super Admin', 'Admin', 'Moderator'].includes(adminData.role) ? adminData.role : 'Admin';
  const status = adminData.status === 'Inactive' ? 'Inactive' : 'Active';
  const password = String(adminData.password || '').trim();
  const sheet = getSpreadsheet().getSheetByName("Admins");
  const rows = sheet.getDataRange().getValues();
  if (adminData.id) {
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === adminData.id) {
        sheet.getRange(i + 1, 3, 1, 2).setValues([[fullName, role]]);
        sheet.getRange(i + 1, 7).setValue(status);
        if (password) {
          const salt = generateRandomToken(16);
          sheet.getRange(i + 1, 5, 1, 2).setValues([[salt, hashPassword(password, salt)]]);
        }
        return { success: true, message: 'অ্যাডমিন হালনাগাদ হয়েছে।' };
      }
    }
  } else {
    const salt = generateRandomToken(16);
    sheet.appendRow(['ADM-' + String(rows.length).padStart(3, '0'), username, fullName, role, salt, hashPassword(password, salt), status, new Date().toISOString(), '']);
    return { success: true, message: 'নতুন অ্যাডমিন তৈরি হয়েছে।' };
  }
}

function exportBackupData(token) {
  const session = requireAuth(token, ['Super Admin', 'Admin']);
  const backup = {
    exportedAt: new Date().toISOString(),
    members: readSheetObjects("Members"),
    monthlyRecords: readSheetObjects("Monthly_Records"),
    winners: readSheetObjects("Winners"),
    settings: getSettingsMap()
  };
  logActivity(session, 'BACKUP', 'Database', '-', 'Exported backup');
  return { success: true, backup };
}

function readSheetObjects(sheetName) {
  const sheet = getSpreadsheet().getSheetByName(sheetName);
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const res = [];
  for (let i = 1; i < data.length; i++) {
    const obj = {};
    let has = false;
    for (let j = 0; j < headers.length; j++) {
      let val = data[i][j];
      if (val instanceof Date) val = val.toISOString();
      if (val !== '' && val !== null && val !== undefined) has = true;
      obj[headers[j]] = val;
    }
    if (has) res.push(obj);
  }
  return res;
}

function getSettingsMap() {
  const map = {};
  readSheetObjects("Settings").forEach(r => {
    const k = r.Key || r.Setting;
    if (k) map[k] = r.Value;
  });
  return map;
}
