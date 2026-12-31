import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = process.env.DB_FILE ? path.resolve(process.env.DB_FILE) : path.join(DATA_DIR, 'db.json');

const PORT = process.env.PORT || 5000;
const INSECURE_DEFAULT_SECRET = 'uttoron_2027_secure_jwt_secret_key';
const JWT_SECRET = process.env.JWT_SECRET || INSECURE_DEFAULT_SECRET;
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || JWT_SECRET === INSECURE_DEFAULT_SECRET)) {
  console.error('FATAL: Insecure default JWT_SECRET cannot be used when NODE_ENV=production. Set process.env.JWT_SECRET.');
  process.exit(1);
}
const TOKEN_EXPIRES_IN = '4h';
const MAX_LOGIN_ATTEMPTS = 5;
const RATE_LIMIT_MS = 15 * 60 * 1000;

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
  ['M028', 'সাকিব ভাই', 1], ['M029', 'মিজান ভাই', 1], ['M030', 'সাইফুল ভাই', 1],
];

function sanitize(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[<>]/g, '').trim();
}

function initDb() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(DB_FILE)) return;

  const now = new Date().toISOString();
  const initialDb = {
    settings: {
      orgName: 'উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারি-২০২৭',
      orgSlogan: 'সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে',
      logoUrl: '/logo.png',
      primaryColor: '#804483',
      royalColor: '#35203F',
      accentColor: '#D4A017',
      secondaryColor: '#B1B72E',
      footerText: '© উত্তরণ',
      defaultUnitPrice: '2500',
      activeMonth: '1',
      activeYear: '2027',
      drawTargetDate: '',
      drawTitle: 'পরবর্তী ড্র শুরু হতে বাকি',
    },
    members: INITIAL_MEMBERS.map(([id, name, qty]) => ({
      ID: id,
      Name: name,
      Quantity: qty,
      Status: 'Active',
      CreatedAt: now,
      UpdatedAt: now,
    })),
    counters: { nextMemberNumber: INITIAL_MEMBERS.length + 1 },
    revokedTokens: [],
    distributionSettings: {
      scheduleDate: '',
      scheduleTime: '20:00',
      announcementDuration: 5,
      publicationInterval: 3,
      scheduledCount: 4,
      scrollSpeed: 30,
      enableAnimations: true,
      reducedMotionMode: false,
      drawEnabled: true,
      drawMenuEnabled: true,
      drawTitle: 'পরবর্তী ড্র শুরু হতে বাকি',
      drawCompletedMessage: 'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।',
      scheduleApproved: false,
    },
    distributionHistory: [],
    monthlyRecords: [],
    winners: [],
    admins: [
      {
        ID: 'ADM-001',
        Username: 'admin',
        FullName: 'প্রধান অ্যাডমিন',
        Role: 'Super Admin',
        PasswordHash: bcrypt.hashSync('Admin@123', 10),
        Status: 'Active',
        CreatedAt: now,
        LastLogin: '',
      },
    ],
    activityLogs: [
      {
        ID: 'LOG-1001',
        Timestamp: now,
        AdminUser: 'system',
        AdminRole: 'System',
        ActionType: 'INIT',
        Target: 'Database',
        PreviousValue: '-',
        UpdatedValue: 'Initialized Uttoron 2027 Node.js database with 30 members (48 tokens)',
      },
    ],
  };

  fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf8');
}

function readDb() {
  initDb();
  const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  if (!db.settings.logoUrl) db.settings.logoUrl = '/logo.png';
  if (!db.settings.activeMonth) db.settings.activeMonth = '1';
  if (!db.settings.activeYear) db.settings.activeYear = '2027';
  if (db.settings.drawTargetDate === undefined) db.settings.drawTargetDate = '';
  if (!db.settings.drawTitle) db.settings.drawTitle = 'পরবর্তী ড্র শুরু হতে বাকি';
  if (!db.counters) {
    const maxNum = (db.members || []).reduce((max, x) => {
      const match = /^M(\d+)$/i.exec(String(x.ID || ''));
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    db.counters = { nextMemberNumber: maxNum + 1 };
  }
  if (!Array.isArray(db.revokedTokens)) db.revokedTokens = [];
  if (!db.distributionSettings) {
    let migratedDate = '';
    let migratedTime = '20:00';
    if (db.settings.drawTargetDate && String(db.settings.drawTargetDate).includes('T')) {
      const [dPart, tPart] = String(db.settings.drawTargetDate).split('T');
      migratedDate = dPart || '';
      migratedTime = (tPart || '20:00').slice(0, 5);
    }
    db.distributionSettings = {
      scheduleDate: migratedDate,
      scheduleTime: migratedTime,
      announcementDuration: 5,
      publicationInterval: 3,
      scheduledCount: 4,
      scrollSpeed: 30,
      enableAnimations: true,
      reducedMotionMode: false,
      drawTitle: db.settings.drawTitle || 'পরবর্তী ড্র শুরু হতে বাকি',
      scheduleApproved: false,
    };
  }
  if (db.distributionSettings.scrollSpeed === undefined) db.distributionSettings.scrollSpeed = 30;
  if (db.distributionSettings.reducedMotionMode === undefined) db.distributionSettings.reducedMotionMode = false;
  if (db.distributionSettings.drawEnabled === undefined) db.distributionSettings.drawEnabled = true;
  if (db.distributionSettings.drawMenuEnabled === undefined) db.distributionSettings.drawMenuEnabled = true;
  if (!db.distributionSettings.drawCompletedMessage) {
    db.distributionSettings.drawCompletedMessage = 'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।';
  }
  if (!Array.isArray(db.distributionHistory)) db.distributionHistory = [];
  return db;
}

function writeDb(db) {
  const nowSec = Math.floor(Date.now() / 1000);
  if (Array.isArray(db.revokedTokens)) {
    db.revokedTokens = db.revokedTokens.filter((t) => !t.exp || t.exp > nowSec);
  }
  const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

let dbWriteQueue = Promise.resolve();
function withDbLock(fn) {
  const next = dbWriteQueue.then(() => fn());
  dbWriteQueue = next.catch(() => {});
  return next;
}

function addLog(db, user, actionType, target, prevVal, updVal) {
  db.activityLogs.unshift({
    ID: 'LOG-' + Date.now().toString().slice(-6),
    Timestamp: new Date().toISOString(),
    AdminUser: user?.username || 'system',
    AdminRole: user?.role || 'System',
    ActionType: actionType,
    Target: target,
    PreviousValue: String(prevVal || '-'),
    UpdatedValue: String(updVal || '-'),
  });
  if (db.activityLogs.length > 300) db.activityLogs.length = 300;
}

const loginAttempts = new Map();

function isTokenRevoked(token) {
  if (!token) return true;
  if (revokedTokens.has(token)) return true;
  const db = readDb();
  return db.revokedTokens.some((t) => t.token === token);
}

function requireAuth(allowedRoles = []) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : (req.body?.token || req.query?.token || '');
    if (!token || isTokenRevoked(token)) {
      return res.status(401).json({ success: false, message: 'UNAUTHORIZED: সেশন টোকেন অবৈধ বা মেয়াদোত্তীর্ণ।' });
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return res.status(403).json({ success: false, message: 'FORBIDDEN: আপনার এই কাজের অনুমতি নেই।' });
      }
      req.user = decoded;
      next();
    } catch {
      return res.status(401).json({ success: false, message: 'UNAUTHORIZED: সেশন মেয়াদোত্তীর্ণ। পুনরায় লগইন করুন।' });
    }
  };
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const revokedTokens = new Set();

const ORDINALS_BN_SERVER = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম'];
const BN_DIGITS_SERVER = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function toBnDigitsServer(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS_SERVER[Number(d)]);
}

function stripTokenSuffix(name) {
  return String(name || '').replace(/\s*\([০-৯\d]+\)$/, '').trim();
}

function getWonMemberSets(winners) {
  const wonIds = new Set();
  const wonBaseNames = new Set();
  (winners || []).forEach((w) => {
    if (w.MemberID) wonIds.add(w.MemberID);
    const base = stripTokenSuffix(w.memberName);
    if (base) wonBaseNames.add(base);
  });
  return { wonIds, wonBaseNames };
}

function buildTokenPool(members) {
  const pool = [];
  (members || []).forEach((m) => {
    if (m.Status === 'Inactive' || m.Status === 'Archived') return;
    const qty = Math.max(1, Number(m.Quantity || 1));
    if (qty === 1) {
      pool.push({ memberId: m.ID, tokenName: m.Name });
    } else {
      for (let i = 1; i <= qty; i++) {
        pool.push({
          memberId: m.ID,
          tokenName: `${m.Name} (${toBnDigitsServer(String(i).padStart(2, '0'))})`,
        });
      }
    }
  });
  return pool;
}

async function executeAutoDrawIfDue(month, year) {
  const initialCheck = readDb();
  const ds = initialCheck.distributionSettings || {};
  if (ds.drawEnabled === false) return false;
  const scheduleDate = String(ds.scheduleDate || '').trim();
  if (!scheduleDate) return false;

  const scheduleTime = String(ds.scheduleTime || '20:00').trim();
  const targetMs = Date.parse(`${scheduleDate}T${scheduleTime}:00+06:00`);
  if (Number.isNaN(targetMs) || Date.now() < targetMs) return false;

  const activeMonth = Number(initialCheck.settings?.activeMonth || 1);
  const activeYear = Number(initialCheck.settings?.activeYear || 2027);
  if (Number(month) !== activeMonth || Number(year) !== activeYear) return false;

  const hasBatch = (initialCheck.distributionHistory || []).some(
    (h) => Number(h.month) === activeMonth && Number(h.year) === activeYear
  );
  const hasWinners = (initialCheck.winners || []).some(
    (w) => Number(w.Month) === activeMonth && Number(w.Year) === activeYear
  );
  if (hasBatch || hasWinners) return false;

  return withDbLock(() => {
    const db = readDb();
    const againBatch = (db.distributionHistory || []).some(
      (h) => Number(h.month) === activeMonth && Number(h.year) === activeYear
    );
    const againWinners = (db.winners || []).some(
      (w) => Number(w.Month) === activeMonth && Number(w.Year) === activeYear
    );
    if (againBatch || againWinners) return false;

    const usedTokens = new Set((db.winners || []).map((w) => w.memberName));
    const pool = buildTokenPool(db.members).filter((t) => !usedTokens.has(t.tokenName));
    if (pool.length === 0) return false;

    const count = Math.min(Number(db.distributionSettings?.scheduledCount || 4), pool.length);
    const selected = [];

    for (let i = 0; i < count; i++) {
      const chosenIdx = crypto.randomInt(0, pool.length);
      const [chosen] = pool.splice(chosenIdx, 1);
      selected.push({
        slot: i + 1,
        memberId: chosen.memberId,
        memberName: chosen.tokenName,
        note: `${ORDINALS_BN_SERVER[i] || `${i + 1}ম`} বিজয়ী`,
        prize: '',
      });
    }

    const publishedAt = new Date().toISOString();
    const batch = {
      id: `DIST-AUTO-${activeYear}-${activeMonth}-${Date.now()}`,
      month: activeMonth,
      year: activeYear,
      publishedAt,
      publishedBy: 'auto-raffle-draw',
      results: selected,
    };

    db.distributionHistory = [batch, ...(db.distributionHistory || [])];
    selected.forEach((item, idx) => {
      db.winners.push({
        ID: `W-${activeYear}-${activeMonth}-${idx + 1}`,
        MemberID: item.memberId,
        Month: activeMonth,
        Year: activeYear,
        Position: idx + 1,
        memberName: item.memberName,
        note: item.note,
        prize: item.prize,
      });
    });

    addLog(db, { username: 'auto-draw', role: 'System' }, 'AUTO_RAFFLE_DRAW', `Month ${activeMonth}/${activeYear}`, '-', `${selected.length} winners drawn automatically`);
    writeDb(db);
    return true;
  });
}

// --- Public Routes ---
app.get('/api/public', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const preDb = readDb();
  const reqMonth = Number(req.query.month || preDb.settings.activeMonth || 1);
  const reqYear = Number(req.query.year || preDb.settings.activeYear || 2027);
  await executeAutoDrawIfDue(reqMonth, reqYear);
  const db = readDb();
  const month = Number(req.query.month || db.settings.activeMonth || 1);
  const year = Number(req.query.year || db.settings.activeYear || 2027);
  const unitPrice = Number(db.settings.defaultUnitPrice || 2500);

  const activeMembers = db.members.filter((m) => m.Status !== 'Inactive' && m.Status !== 'Archived');
  const recMap = {};
  db.monthlyRecords
    .filter((r) => Number(r.Month) === month && Number(r.Year) === year)
    .forEach((r) => { recMap[r.MemberID] = r; });

  const payments = activeMembers
    .map((m) => {
      const r = recMap[m.ID];
      return {
        _sortId: m.ID,
        name: m.Name,
        status: r && r.Status === 'Paid' ? 'Paid' : 'Due',
      };
    })
    .sort((a, b) => (a.status === b.status ? a._sortId.localeCompare(b._sortId) : a.status === 'Paid' ? -1 : 1))
    .map(({ _sortId, ...publicItem }) => publicItem);

  const winners = db.winners
    .filter((w) => Number(w.Month) === month && Number(w.Year) === year)
    .map(({ MemberID, ...rest }) => rest);

  const allWinners = [...db.winners]
    .sort((a, b) => {
      if (Number(b.Year) !== Number(a.Year)) return Number(b.Year) - Number(a.Year);
      if (Number(b.Month) !== Number(a.Month)) return Number(b.Month) - Number(a.Month);
      return Number(a.Position || 0) - Number(b.Position || 0);
    })
    .map(({ MemberID, ...rest }) => rest);

  const usedPublicTokens = new Set((db.winners || []).map((w) => w.memberName));
  const remainingPool = buildTokenPool(activeMembers).filter((t) => !usedPublicTokens.has(t.tokenName));
  const remainingMemberIds = new Set(remainingPool.map((t) => t.memberId));
  const eligibleDrawMembers = activeMembers.filter((m) => remainingMemberIds.has(m.ID));
  const drawMembers = eligibleDrawMembers.map((m) => ({ id: m.ID, name: m.Name }));
  const drawTokens = remainingPool.map((t) => t.tokenName);
  const totalQty = activeMembers.reduce((sum, m) => sum + Number(m.Quantity || 0), 0);

  const ds = db.distributionSettings || {};
  const publicDistributionSettings = {
    scheduleDate: ds.scheduleDate || '',
    scheduleTime: ds.scheduleTime || '20:00',
    announcementDuration: Number(ds.announcementDuration || 5),
    publicationInterval: Number(ds.publicationInterval || 3),
    scheduledCount: Number(ds.scheduledCount || 4),
    scrollSpeed: Number(ds.scrollSpeed || 30),
    enableAnimations: ds.enableAnimations !== false,
    reducedMotionMode: Boolean(ds.reducedMotionMode),
    drawEnabled: ds.drawEnabled !== false,
    drawMenuEnabled: ds.drawMenuEnabled !== false,
    drawTitle: ds.drawTitle || db.settings.drawTitle || 'পরবর্তী ড্র শুরু হতে বাকি',
    drawCompletedMessage: ds.drawCompletedMessage || 'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।',
    scheduleApproved: Boolean(ds.scheduleApproved),
    totalQty,
  };

  const publicDistributionHistory = (db.distributionHistory || []).map((batch) => ({
    id: batch.id,
    month: batch.month,
    year: batch.year,
    publishedAt: batch.publishedAt,
    results: (batch.results || []).map(({ memberId, ...r }) => r),
  }));

  if (!publicDistributionHistory.some((b) => Number(b.month) === month && Number(b.year) === year) && winners.length > 0) {
    publicDistributionHistory.unshift({
      id: `DIST-SYNC-${year}-${month}`,
      month,
      year,
      publishedAt: new Date().toISOString(),
      results: winners.map((w, idx) => ({
        slot: idx + 1,
        memberName: w.memberName,
        note: w.note || `${idx + 1}ম বিজয়ী`,
        prize: w.prize || '',
      })),
    });
  }

  res.json({
    success: true,
    month,
    year,
    settings: db.settings,
    payments,
    winners,
    allWinners,
    drawMembers,
    drawTokens,
    distributionSettings: publicDistributionSettings,
    distributionHistory: publicDistributionHistory,
  });
});

app.get('/api/verify', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : (req.query.token || '');
  if (!token || isTokenRevoked(token)) return res.json({ success: false });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return res.json({ success: true, user: decoded });
  } catch {
    return res.json({ success: false });
  }
});

// --- Auth Routes ---
app.post('/api/login', (req, res) => {
  const username = sanitize(req.body?.username).toLowerCase();
  const password = String(req.body?.password || '').trim();
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'User ID ও Password আবশ্যক।' });
  }

  const attempt = loginAttempts.get(username) || { count: 0, until: 0 };
  if (attempt.until > Date.now()) {
    return res.status(429).json({ success: false, message: 'অনেকবার ভুল চেষ্টা। ১৫ মিনিট পর আবার চেষ্টা করুন।' });
  }

  const db = readDb();
  const admin = db.admins.find((a) => a.Username.toLowerCase() === username);
  if (!admin || admin.Status !== 'Active' || !bcrypt.compareSync(password, admin.PasswordHash)) {
    const nextCount = attempt.count + 1;
    loginAttempts.set(username, {
      count: nextCount,
      until: nextCount >= MAX_LOGIN_ATTEMPTS ? Date.now() + RATE_LIMIT_MS : 0,
    });
    return res.status(401).json({ success: false, message: 'ভুল User ID বা Password।' });
  }

  loginAttempts.delete(username);
  admin.LastLogin = new Date().toISOString();
  const userObj = { id: admin.ID, username: admin.Username, fullName: admin.FullName, role: admin.Role };
  const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
  addLog(db, userObj, 'LOGIN', 'Auth', '-', 'Logged in');
  writeDb(db);

  res.json({ success: true, token, user: userObj });
});

app.post('/api/logout', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : (req.body?.token || '');
  if (token) {
    revokedTokens.add(token);
    await withDbLock(() => {
      const db = readDb();
      const decoded = jwt.decode(token);
      if (!db.revokedTokens.some((t) => t.token === token)) {
        db.revokedTokens.push({ token, exp: decoded?.exp || 0 });
        writeDb(db);
      }
    });
  }
  res.json({ success: true });
});

// --- Admin Protected Routes ---
app.post('/api/admin/data', requireAuth(), async (req, res) => {
  const preDb = readDb();
  const reqMonth = Number(req.body?.month || preDb.settings.activeMonth || 1);
  const reqYear = Number(req.body?.year || preDb.settings.activeYear || 2027);
  await executeAutoDrawIfDue(reqMonth, reqYear);
  const db = readDb();
  const month = Number(req.body?.month || 1);
  const year = Number(req.body?.year || 2027);

  const payments = db.monthlyRecords.filter((r) => Number(r.Month) === month && Number(r.Year) === year);
  const winners = db.winners.filter((w) => Number(w.Month) === month && Number(w.Year) === year);
  const monthlyTotals = Array.from({ length: 12 }, (_, idx) => {
    const mNum = idx + 1;
    const collected = db.monthlyRecords
      .filter((r) => Number(r.Month) === mNum && Number(r.Year) === year && r.Status === 'Paid')
      .reduce((sum, r) => sum + Number(r.Amount || 0), 0);
    return { month: mNum, collected };
  });
  const admins = ['Super Admin', 'Admin'].includes(req.user.role)
    ? db.admins.map(({ PasswordHash, ...rest }) => rest)
    : [];

  const activeMembersList = db.members.filter((m) => m.Status !== 'Inactive' && m.Status !== 'Archived');
  const totalQty = activeMembersList.reduce((sum, m) => sum + Number(m.Quantity || 0), 0);
  const monthlyAllocation = totalQty / 12;
  const hasFraction = totalQty % 12 !== 0;

  res.json({
    success: true,
    user: req.user,
    month,
    year,
    settings: db.settings,
    members: db.members.filter((m) => m.Status !== 'Archived'),
    payments,
    winners,
    monthlyTotals,
    allWinners: db.winners,
    distributionSettings: db.distributionSettings,
    distributionHistory: db.distributionHistory,
    qtySummary: {
      totalQty,
      monthlyAllocation,
      hasFraction,
      activeMemberCount: activeMembersList.length,
    },
    admins,
    logs: db.activityLogs.slice(0, 150),
  });
});

app.post('/api/admin/member', requireAuth(['Super Admin', 'Admin', 'Moderator']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const name = sanitize(req.body?.name).replace(/\s+/g, ' ').trim();
    const rawQty = Number(req.body?.quantity ?? 1);
    if (!Number.isFinite(rawQty) || rawQty < 1 || rawQty > 1000 || !Number.isInteger(rawQty)) {
      return res.status(400).json({ success: false, message: 'Quantity ১ থেকে ১০০০ এর মধ্যে পূর্ণসংখ্যা হতে হবে।' });
    }
    const status = req.body?.status === 'Inactive' ? 'Inactive' : 'Active';
    if (!name || name.length < 2) return res.status(400).json({ success: false, message: 'নাম কমপক্ষে ২ অক্ষরের হতে হবে।' });

    if (!req.body?.allowDuplicate) {
      const duplicateName = db.members.find(
        (x) => x.Status !== 'Archived' && x.Name.replace(/\s+/g, ' ').trim().toLowerCase() === name.toLowerCase() && x.ID !== req.body?.id
      );
      if (duplicateName) {
        return res.status(400).json({ success: false, message: `"${name}" ইতিমধ্যে সদস্য তালিকায় রয়েছে।` });
      }
    }

    const now = new Date().toISOString();
    if (req.body?.id) {
      const m = db.members.find((x) => x.ID === req.body.id && x.Status !== 'Archived');
      if (!m) return res.status(404).json({ success: false, message: 'সদস্য পাওয়া যায়নি।' });
      const prev = `${m.Name} (Qty:${m.Quantity})`;
      m.Name = name;
      m.Quantity = rawQty;
      m.Status = status;
      m.UpdatedAt = now;
      addLog(db, req.user, 'UPDATE_MEMBER', m.ID, prev, `${name} (Qty:${rawQty})`);
      writeDb(db);
      return res.json({ success: true, message: 'সদস্য হালনাগাদ হয়েছে।' });
    }

    const nextNum = db.counters.nextMemberNumber || 1;
    db.counters.nextMemberNumber = nextNum + 1;
    const newId = 'M' + String(nextNum).padStart(3, '0');
    db.members.push({ ID: newId, Name: name, Quantity: rawQty, Status: status, CreatedAt: now, UpdatedAt: now });
    addLog(db, req.user, 'ADD_MEMBER', newId, '-', `${name} (Qty:${rawQty})`);
    writeDb(db);
    res.json({ success: true, message: 'নতুন সদস্য যুক্ত হয়েছে।', id: newId });
  });
});

app.post('/api/admin/member/delete', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const id = sanitize(req.body?.id);
    const m = db.members.find((item) => item.ID === id && item.Status !== 'Archived');
    if (!m) return res.status(404).json({ success: false, message: 'সদস্য পাওয়া যায়নি।' });

    // Soft-archive to preserve historical payment records and prevent Member ID reuse
    m.Status = 'Archived';
    m.ArchivedAt = new Date().toISOString();
    addLog(db, req.user, 'ARCHIVE_MEMBER', id, m.Name, 'Archived (historical records preserved)');
    writeDb(db);
    res.json({ success: true, message: 'সদস্য মুছে ফেলা হয়েছে (পূর্বের হিসাব সংরক্ষিত)।' });
  });
});

app.post('/api/admin/payment', requireAuth(['Super Admin', 'Admin', 'Moderator']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const memberId = sanitize(req.body?.memberId);
    const month = Number(req.body?.month);
    const year = Number(req.body?.year);

    if (req.body?.quantity === '' || req.body?.quantity === null) {
      return res.status(400).json({ success: false, message: 'Quantity ফাঁকা রাখা যাবে না।' });
    }
    if (req.body?.unitPrice === '' || req.body?.unitPrice === null) {
      return res.status(400).json({ success: false, message: 'Unit Price ফাঁকা রাখা যাবে না।' });
    }

    const quantity = Number(req.body?.quantity ?? 1);
    const unitPrice = req.body?.unitPrice !== undefined ? Number(req.body.unitPrice) : Number(db.settings.defaultUnitPrice || 2500);

    if (!db.members.some((m) => m.ID === memberId && m.Status !== 'Archived')) {
      return res.status(404).json({ success: false, message: 'সদস্য খুঁজে পাওয়া যায়নি।' });
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'সঠিক মাস (১–১২) নির্বাচন করুন।' });
    }
    if (!Number.isInteger(year) || year < 2020 || year > 2100) {
      return res.status(400).json({ success: false, message: 'সঠিক বছর নির্বাচন করুন।' });
    }
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 1000 || !Number.isInteger(quantity)) {
      return res.status(400).json({ success: false, message: 'Quantity ১ থেকে ১০০০ এর মধ্যে পূর্ণসংখ্যা হতে হবে।' });
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 10000000) {
      return res.status(400).json({ success: false, message: 'Unit Price ০ থেকে ১,০০,০০,০০০ এর মধ্যে হতে হবে।' });
    }

    const amount = Math.round(quantity * unitPrice * 100) / 100;
    const status = req.body?.status === 'Paid' ? 'Paid' : 'Due';
    const now = new Date().toISOString();

    let rec = db.monthlyRecords.find((r) => r.MemberID === memberId && Number(r.Month) === month && Number(r.Year) === year);
    if (rec) {
      const prev = `${rec.Amount} (${rec.Status})`;
      rec.Quantity = quantity;
      rec.UnitPrice = unitPrice;
      rec.Amount = amount;
      rec.Status = status;
      rec.PaidAt = status === 'Paid' ? now : '';
      rec.UpdatedAt = now;
      addLog(db, req.user, 'UPDATE_PAYMENT', `${memberId} (${month}/${year})`, prev, `${amount} (${status})`);
    } else {
      db.monthlyRecords.push({
        ID: `${year}-${String(month).padStart(2, '0')}-${memberId}`,
        MemberID: memberId,
        Month: month,
        Year: year,
        Quantity: quantity,
        UnitPrice: unitPrice,
        Amount: amount,
        Status: status,
        PaidAt: status === 'Paid' ? now : '',
        UpdatedAt: now,
      });
      addLog(db, req.user, 'ADD_PAYMENT', `${memberId} (${month}/${year})`, '-', `${amount} (${status})`);
    }
    writeDb(db);
    res.json({ success: true, message: 'পেমেন্ট হালনাগাদ হয়েছে।' });
  });
});

app.post('/api/admin/winners', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const month = Number(req.body?.month || db.settings.activeMonth || 1);
    const year = Number(req.body?.year || db.settings.activeYear || 2027);
    const list = Array.isArray(req.body?.winners) ? req.body.winners : [];

    const otherMonthsUsedTokens = new Set(
      db.winners
        .filter((w) => !(Number(w.Month) === month && Number(w.Year) === year))
        .map((w) => w.memberName)
    );
    const seenTokens = new Set();
    const resolvedList = [];

    for (const w of list) {
      const rawId = sanitize(w.memberId || w.MemberID || '');
      const rawName = sanitize(w.memberName);
      if (!rawId && !rawName) continue;

      const baseName = stripTokenSuffix(rawName);
      const member = rawId
        ? db.members.find((m) => m.ID === rawId)
        : db.members.find((m) => (m.Name === rawName || m.Name === baseName) && m.Status !== 'Archived');

      const resolvedId = member ? member.ID : rawId;
      const resolvedName = rawName || (member ? member.Name : '');

      if (seenTokens.has(resolvedName) || otherMonthsUsedTokens.has(resolvedName)) {
        return res.status(400).json({ success: false, message: `"${resolvedName}" ইতিমধ্যে বিজয়ী হিসেবে ব্যবহৃত হয়েছে।` });
      }
      seenTokens.add(resolvedName);
      resolvedList.push({
        MemberID: resolvedId,
        memberName: resolvedName,
        note: sanitize(w.note || ''),
        prize: sanitize(w.prize || ''),
      });
    }

    db.winners = db.winners.filter((w) => !(Number(w.Month) === month && Number(w.Year) === year));
    resolvedList.forEach((w, idx) => {
      db.winners.push({
        ID: `W-${year}-${month}-${idx + 1}`,
        MemberID: w.MemberID,
        Month: month,
        Year: year,
        Position: idx + 1,
        memberName: w.memberName,
        note: w.note || `${idx + 1}ম বিজয়ী`,
        prize: w.prize,
      });
    });

    addLog(db, req.user, 'SAVE_WINNERS', `Month ${month}`, '-', `${resolvedList.length} winners saved`);
    if (resolvedList.length > 0) {
      const existingIdx = (db.distributionHistory || []).findIndex(
        (h) => Number(h.month) === month && Number(h.year) === year
      );
      const syncedBatch = {
        id: `DIST-${year}-${month}-${Date.now()}`,
        month,
        year,
        publishedAt: new Date().toISOString(),
        publishedBy: req.user.username,
        results: resolvedList.map((item, idx) => ({
          slot: idx + 1,
          memberId: item.MemberID,
          memberName: item.memberName,
          note: item.note || `${idx + 1}ম বিজয়ী`,
          prize: item.prize || '',
        })),
      };
      if (existingIdx >= 0) {
        db.distributionHistory[existingIdx] = syncedBatch;
      } else {
        db.distributionHistory = [syncedBatch, ...(db.distributionHistory || [])];
      }
    } else {
      db.distributionHistory = (db.distributionHistory || []).filter(
        (h) => !(Number(h.month) === month && Number(h.year) === year)
      );
    }
    writeDb(db);
    res.json({ success: true, message: 'বিজয়ী তালিকা সংরক্ষিত হয়েছে।' });
  });
});

app.post('/api/admin/distribution/settings', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const ds = db.distributionSettings || {};
    const scheduleDate = sanitize(req.body?.scheduleDate ?? ds.scheduleDate ?? '');
    const scheduleTime = sanitize(req.body?.scheduleTime ?? ds.scheduleTime ?? '20:00');
    const announcementDuration = Number(req.body?.announcementDuration ?? ds.announcementDuration ?? 5);
    const publicationInterval = Number(req.body?.publicationInterval ?? ds.publicationInterval ?? 3);
    const scheduledCount = Number(req.body?.scheduledCount ?? ds.scheduledCount ?? 4);
    const scrollSpeed = Number(req.body?.scrollSpeed ?? ds.scrollSpeed ?? 30);
    const enableAnimations = req.body?.enableAnimations !== undefined ? Boolean(req.body.enableAnimations) : ds.enableAnimations !== false;
    const reducedMotionMode = req.body?.reducedMotionMode !== undefined ? Boolean(req.body.reducedMotionMode) : Boolean(ds.reducedMotionMode);
    const drawEnabled = req.body?.drawEnabled !== undefined ? Boolean(req.body.drawEnabled) : ds.drawEnabled !== false;
    const drawMenuEnabled = req.body?.drawMenuEnabled !== undefined ? Boolean(req.body.drawMenuEnabled) : ds.drawMenuEnabled !== false;
    const drawTitle = sanitize(req.body?.drawTitle ?? ds.drawTitle ?? 'পরবর্তী ড্র শুরু হতে বাকি');
    const drawCompletedMessage = sanitize(req.body?.drawCompletedMessage ?? ds.drawCompletedMessage ?? 'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।');
    const scheduleApproved = req.body?.scheduleApproved !== undefined ? Boolean(req.body.scheduleApproved) : Boolean(ds.scheduleApproved);

    if (!Number.isFinite(announcementDuration) || announcementDuration < 1 || announcementDuration > 120) {
      return res.status(400).json({ success: false, message: 'ঘোষণার সময়কাল ১ থেকে ১২০ সেকেন্ডের মধ্যে হতে হবে।' });
    }
    if (!Number.isFinite(publicationInterval) || publicationInterval < 1 || publicationInterval > 60) {
      return res.status(400).json({ success: false, message: 'ফলাফল প্রকাশের বিরতি ১ থেকে ৬০ সেকেন্ডের মধ্যে হতে হবে।' });
    }
    if (!Number.isInteger(scheduledCount) || scheduledCount < 1 || scheduledCount > 20) {
      return res.status(400).json({ success: false, message: 'নির্ধারিত বণ্টন সংখ্যা ১ থেকে ২০-এর মধ্যে পূর্ণসংখ্যা হতে হবে।' });
    }
    if (!Number.isFinite(scrollSpeed) || scrollSpeed < 8 || scrollSpeed > 120) {
      return res.status(400).json({ success: false, message: 'স্ক্রলিং গতি ৮ থেকে ১২০ সেকেন্ডের মধ্যে হতে হবে।' });
    }

    db.distributionSettings = {
      scheduleDate,
      scheduleTime,
      announcementDuration,
      publicationInterval,
      scheduledCount,
      scrollSpeed,
      enableAnimations,
      reducedMotionMode,
      drawEnabled,
      drawMenuEnabled,
      drawTitle,
      drawCompletedMessage,
      scheduleApproved,
    };
    db.settings.drawTitle = drawTitle;
    db.settings.drawTargetDate = scheduleDate ? `${scheduleDate}T${scheduleTime || '20:00'}` : '';

    addLog(db, req.user, 'UPDATE_DISTRIBUTION_SETTINGS', 'Distribution', '-', `${scheduleDate || 'Unscheduled'} ${scheduleTime}`);
    writeDb(db);
    res.json({ success: true, message: 'বণ্টন সেটিংস সংরক্ষিত হয়েছে।', distributionSettings: db.distributionSettings });
  });
});

app.post('/api/admin/distribution/publish', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const month = Number(req.body?.month || db.settings.activeMonth || 1);
    const year = Number(req.body?.year || db.settings.activeYear || 2027);
    const results = Array.isArray(req.body?.results) ? req.body.results : [];

    const activeMembersList = db.members.filter((m) => m.Status !== 'Inactive' && m.Status !== 'Archived');
    const totalQty = activeMembersList.reduce((sum, m) => sum + Number(m.Quantity || 0), 0);
    if (totalQty % 12 !== 0 && !db.distributionSettings?.scheduleApproved) {
      return res.status(400).json({
        success: false,
        message: 'মোট QTY ১২ দিয়ে বিভাজ্য নয়। প্রকাশের আগে সুষম বার্ষিক বণ্টন অনুমোদন করুন।',
      });
    }

    const alreadyPublishedBatch = (db.distributionHistory || []).find(
      (h) => Number(h.month) === month && Number(h.year) === year
    );
    if (alreadyPublishedBatch) {
      return res.status(400).json({
        success: false,
        message: `${month}/${year} মাসের বণ্টন ফলাফল ইতিমধ্যে প্রকাশিত হয়েছে।`,
      });
    }

    const existingWonTokens = new Set((db.winners || []).map((w) => w.memberName));
    const batchSeenTokens = new Set();
    const resolved = [];

    for (let i = 0; i < results.length; i++) {
      const r = results[i];
      const rawId = sanitize(r.memberId || r.MemberID || '');
      const rawName = sanitize(r.memberName || r.tokenName || '');
      if (!rawId && !rawName) continue;

      const baseName = stripTokenSuffix(rawName);
      const member = rawId
        ? db.members.find((m) => m.ID === rawId && m.Status !== 'Archived')
        : db.members.find((m) => (m.Name === rawName || m.Name === baseName) && m.Status !== 'Archived');

      if (!member) {
        return res.status(400).json({ success: false, message: `সদস্য পাওয়া যায়নি: ${rawId || rawName}` });
      }
      const tokenName = rawName || member.Name;
      if (batchSeenTokens.has(tokenName) || existingWonTokens.has(tokenName)) {
        return res.status(400).json({ success: false, message: `"${tokenName}" ইতিমধ্যে বিজয়ী হিসেবে প্রকাশিত হয়েছে।` });
      }
      batchSeenTokens.add(tokenName);
      resolved.push({
        slot: i + 1,
        memberId: member.ID,
        memberName: tokenName,
        note: sanitize(r.note || `${i + 1}ম বিজয়ী`),
        prize: sanitize(r.prize || ''),
      });
    }

    if (resolved.length === 0) {
      return res.status(400).json({ success: false, message: 'অন্তত একজন বৈধ সদস্য নির্বাচন করুন।' });
    }

    const publishedAt = new Date().toISOString();
    const batch = {
      id: `DIST-${year}-${month}-${Date.now()}`,
      month,
      year,
      publishedAt,
      publishedBy: req.user.username,
      results: resolved,
    };

    db.distributionHistory = [batch, ...(db.distributionHistory || [])];
    db.winners = db.winners.filter((w) => !(Number(w.Month) === month && Number(w.Year) === year));
    resolved.forEach((item, idx) => {
      db.winners.push({
        ID: `W-${year}-${month}-${idx + 1}`,
        MemberID: item.memberId,
        Month: month,
        Year: year,
        Position: idx + 1,
        memberName: item.memberName,
        note: item.note,
        prize: item.prize,
      });
    });

    addLog(db, req.user, 'PUBLISH_DISTRIBUTION', `Month ${month}/${year}`, '-', `${resolved.length} results published`);
    writeDb(db);
    res.json({ success: true, message: 'বণ্টন ফলাফল সফলভাবে প্রকাশিত হয়েছে।', batch });
  });
});

app.post('/api/admin/distribution/reset', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    const month = Number(req.body?.month || db.settings.activeMonth || 1);
    const year = Number(req.body?.year || db.settings.activeYear || 2027);
    const prevCount = db.winners.filter((w) => Number(w.Month) === month && Number(w.Year) === year).length;
    db.winners = db.winners.filter((w) => !(Number(w.Month) === month && Number(w.Year) === year));
    db.distributionHistory = (db.distributionHistory || []).filter(
      (h) => !(Number(h.month) === month && Number(h.year) === year)
    );
    if (db.distributionSettings) {
      db.distributionSettings.scheduleDate = '';
    }
    if (db.settings) {
      db.settings.drawTargetDate = '';
    }
    addLog(db, req.user, 'RESET_DISTRIBUTION', `Month ${month}/${year}`, `${prevCount} winners`, 'Cleared for new draw');
    writeDb(db);
    res.json({ success: true, message: `${month}/${year} মাসের ড্র ফলাফল রিসেট করা হয়েছে।` });
  });
});

app.post('/api/admin/settings', requireAuth(['Super Admin', 'Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
    if (req.body?.defaultUnitPrice !== undefined) {
      const up = Number(req.body.defaultUnitPrice);
      if (!Number.isFinite(up) || up < 0 || up > 10000000) {
        return res.status(400).json({ success: false, message: 'Unit Price ০ থেকে ১,০০,০০,০০০ এর মধ্যে হতে হবে।' });
      }
    }
    if (req.body?.activeMonth !== undefined) {
      const am = Number(req.body.activeMonth);
      if (!Number.isInteger(am) || am < 1 || am > 12) {
        return res.status(400).json({ success: false, message: 'সঠিক মাস (১–১২) নির্বাচন করুন।' });
      }
    }
    const allowed = [
      'orgName', 'orgSlogan', 'logoUrl', 'primaryColor', 'royalColor',
      'accentColor', 'secondaryColor', 'footerText', 'defaultUnitPrice', 'activeMonth',
      'drawTargetDate', 'drawTitle'
    ];
    allowed.forEach((k) => {
      if (req.body?.[k] !== undefined) {
        if (k === 'logoUrl') {
          const u = String(req.body[k] || '').trim();
          if (!u || u.startsWith('/') || u.startsWith('https://') || u.startsWith('http://') || u.startsWith('data:image/')) {
            db.settings[k] = u;
          }
        } else {
          db.settings[k] = sanitize(req.body[k]);
        }
      }
    });
    addLog(db, req.user, 'UPDATE_SETTINGS', 'Settings', '-', `Active Month: ${db.settings.activeMonth}`);
    writeDb(db);
    res.json({ success: true, message: 'সেটিংস সংরক্ষিত হয়েছে।' });
  });
});

app.post('/api/admin/accounts', requireAuth(['Super Admin']), async (req, res) => {
  await withDbLock(() => {
    const db = readDb();
  const username = sanitize(req.body?.username).toLowerCase();
  const fullName = sanitize(req.body?.fullName);
  const role = ['Super Admin', 'Admin', 'Moderator'].includes(req.body?.role) ? req.body.role : 'Admin';
  const status = req.body?.status === 'Inactive' ? 'Inactive' : 'Active';
  const password = String(req.body?.password || '').trim();

  if (!username || !fullName) {
    return res.status(400).json({ success: false, message: 'User ID এবং পূর্ণ নাম আবশ্যক।' });
  }

  if (req.body?.id) {
    const adm = db.admins.find((a) => a.ID === req.body.id);
    if (!adm) return res.status(404).json({ success: false, message: 'অ্যাডমিন পাওয়া যায়নি।' });
    if (adm.ID === 'ADM-001' && status === 'Inactive') {
      return res.status(400).json({ success: false, message: 'প্রধান Super Admin অ্যাকাউন্ট নিষ্ক্রিয় করা যাবে না।' });
    }

    const duplicate = db.admins.find((a) => a.Username.toLowerCase() === username && a.ID !== req.body.id);
    if (duplicate) return res.status(400).json({ success: false, message: 'এই User ID ইতিমধ্যে ব্যবহৃত হয়েছে।' });

    const prev = `${adm.Username} (${adm.Role}, ${adm.Status})`;
    adm.Username = username;
    adm.FullName = fullName;
    adm.Role = role;
    adm.Status = status;
    if (password) {
      if (password.length < 6) return res.status(400).json({ success: false, message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      adm.PasswordHash = bcrypt.hashSync(password, 10);
    }
    addLog(db, req.user, 'UPDATE_ADMIN', adm.ID, prev, `${username} (${role}, ${status})`);
  } else {
    if (!password || password.length < 6) return res.status(400).json({ success: false, message: 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।' });
    const duplicate = db.admins.find((a) => a.Username.toLowerCase() === username);
    if (duplicate) return res.status(400).json({ success: false, message: 'এই User ID ইতিমধ্যে ব্যবহৃত হয়েছে।' });

    const newId = 'ADM-' + String(db.admins.length + 1).padStart(3, '0');
    db.admins.push({
      ID: newId,
      Username: username,
      FullName: fullName,
      Role: role,
      PasswordHash: bcrypt.hashSync(password, 10),
      Status: status,
      CreatedAt: new Date().toISOString(),
      LastLogin: '',
    });
    addLog(db, req.user, 'ADD_ADMIN', newId, '-', `${username} (${role})`);
  }
    writeDb(db);
    res.json({ success: true, message: 'অ্যাডমিন অ্যাকাউন্ট সংরক্ষিত হয়েছে।' });
  });
});

app.get('/api/admin/backup', requireAuth(['Super Admin', 'Admin']), (req, res) => {
  const db = readDb();
  const { admins, ...safeDb } = db;
  res.json({ success: true, backup: { exportedAt: new Date().toISOString(), ...safeDb } });
});

// JSON 404 for unknown /api routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Serve production Vite build if available
const distDir = path.join(ROOT_DIR, 'dist');
if (fs.existsSync(distDir)) {
  app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(distDir, { maxAge: '1h' }));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
    if (req.path.startsWith('/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

initDb();
app.listen(PORT, () => {
  console.log(`Uttoron 2027 Express API running at http://localhost:${PORT}`);
});
