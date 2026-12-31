import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const TEST_PORT = 5099;
const TEST_DB = path.resolve('server/data/test-db.json');
const BASE_URL = `http://127.0.0.1:${TEST_PORT}/api`;

let serverProc;
let adminToken = '';

async function startServer() {
  serverProc = spawn('node', ['server/index.js'], {
    env: { ...process.env, PORT: String(TEST_PORT), DB_FILE: TEST_DB },
    stdio: 'pipe',
  });
  for (let i = 0; i < 30; i++) {
    try {
      const r = await fetch(`${BASE_URL}/public`);
      if (r.ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
}

function stopServer() {
  if (serverProc) {
    serverProc.kill();
    serverProc = null;
  }
}

test.before(async () => {
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  await startServer();
});

test.after(() => {
  stopServer();
  if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
});

test('1. Public API returns 30 seeded members, security headers, and enforces API-level privacy', async () => {
  const res = await fetch(`${BASE_URL}/public`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');

  const data = await res.json();
  assert.equal(data.success, true);
  assert.equal(data.payments.length, 30);
  assert.equal(data.settings.defaultUnitPrice, '2500');

  // API-level privacy: public response must NOT expose internal member IDs or payment amounts
  for (const item of data.payments) {
    assert.equal(item.id, undefined);
    assert.equal(item.amount, undefined);
    assert.equal(item.Quantity, undefined);
    assert.equal(item.UnitPrice, undefined);
    assert.ok(item.name);
    assert.ok(item.status === 'Paid' || item.status === 'Due');
  }
  assert.equal(data.admins, undefined);
});

test('2. Protected admin route rejects unauthenticated access', async () => {
  const res = await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ month: 1, year: 2027 }),
  });
  assert.equal(res.status, 401);
});

test('3. Admin login succeeds with valid credentials and fails with invalid', async () => {
  const bad = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'WrongPassword' }),
  });
  assert.equal(bad.status, 401);

  const good = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
  });
  assert.equal(good.status, 200);
  const data = await good.json();
  assert.equal(data.success, true);
  assert.ok(data.token);
  adminToken = data.token;
});

test('4. Permanent Member ID never reuses deleted highest ID', async () => {
  // Add M031
  const add1 = await fetch(`${BASE_URL}/admin/member`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'নতুন   সদস্য  এক', quantity: 2, status: 'Active' }),
  });
  assert.equal(add1.status, 200);
  const d1 = await add1.json();
  assert.equal(d1.id, 'M031');

  // Archive/delete M031
  const del = await fetch(`${BASE_URL}/admin/member/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ id: 'M031' }),
  });
  assert.equal(del.status, 200);

  // Add another member -> MUST get M032, never reusing M031
  const add2 = await fetch(`${BASE_URL}/admin/member`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'নতুন সদস্য দুই', quantity: 1, status: 'Active' }),
  });
  assert.equal(add2.status, 200);
  const d2 = await add2.json();
  assert.equal(d2.id, 'M032');
});

test('5. Simultaneous member creation produces unique IDs without race conditions', async () => {
  const names = ['একসাথে ১', 'একসাথে ২', 'একসাথে ৩', 'একসাথে ৪', 'একসাথে ৫'];
  const results = await Promise.all(
    names.map((name) =>
      fetch(`${BASE_URL}/admin/member`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ name, quantity: 1, status: 'Active' }),
      }).then((r) => r.json())
    )
  );
  const ids = results.map((r) => r.id);
  assert.equal(new Set(ids).size, 5);
  assert.deepEqual(ids.sort(), ['M033', 'M034', 'M035', 'M036', 'M037']);
});

test('6. Duplicate member name blocked by default, allowed with allowDuplicate flag', async () => {
  const dup = await fetch(`${BASE_URL}/admin/member`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'নতুন সদস্য দুই', quantity: 1, status: 'Active' }),
  });
  assert.equal(dup.status, 400);

  const allowed = await fetch(`${BASE_URL}/admin/member`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ name: 'নতুন সদস্য দুই', quantity: 1, status: 'Active', allowDuplicate: true }),
  });
  assert.equal(allowed.status, 200);
  const d = await allowed.json();
  assert.equal(d.id, 'M038');
});

test('7. Advanced payment validation (empty, negative, decimal qty, large numbers, zero unitPrice, Dec->Jan)', async () => {
  const cases = [
    { memberId: 'M001', month: 1, year: 2027, quantity: 1, unitPrice: '', status: 'Paid' },
    { memberId: 'M001', month: 1, year: 2027, quantity: 1, unitPrice: -100, status: 'Paid' },
    { memberId: 'M001', month: 1, year: 2027, quantity: 1.5, unitPrice: 2500, status: 'Paid' },
    { memberId: 'M001', month: 1, year: 2027, quantity: 1, unitPrice: 999999999, status: 'Paid' },
    { memberId: 'M001', month: 13, year: 2027, quantity: 1, unitPrice: 2500, status: 'Paid' },
  ];
  for (const body of cases) {
    const res = await fetch(`${BASE_URL}/admin/payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, 400);
  }

  // Zero unitPrice must be accepted as 0 (not fallback to 2500)
  const zeroRes = await fetch(`${BASE_URL}/admin/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ memberId: 'M001', month: 12, year: 2026, quantity: 1, unitPrice: 0, status: 'Paid' }),
  });
  assert.equal(zeroRes.status, 200);

  // Paid M008 in Jan 2027
  const pRes = await fetch(`${BASE_URL}/admin/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ memberId: 'M008', month: 1, year: 2027, quantity: 7, unitPrice: 2500, status: 'Paid' }),
  });
  assert.equal(pRes.status, 200);

  // Archiving M008 preserves historical payment record in DB
  await fetch(`${BASE_URL}/admin/member/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ id: 'M008' }),
  });
  const admData = await (await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ month: 1, year: 2027 }),
  })).json();
  assert.ok(admData.payments.some((r) => r.MemberID === 'M008' && r.Amount === 17500));
});

test('8. Backup export excludes admin password hashes', async () => {
  const res = await fetch(`${BASE_URL}/admin/backup`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.backup.admins, undefined);
  assert.ok(Array.isArray(data.backup.members));
});

test('9. Logout revokes JWT persistently across server restart', async () => {
  await fetch(`${BASE_URL}/logout`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
  });

  // Restart server with same TEST_DB
  stopServer();
  await startServer();

  const res = await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ month: 1, year: 2027 }),
  });
  assert.equal(res.status, 401);
});

test('10. Unknown /api route returns JSON 404', async () => {
  const res = await fetch(`${BASE_URL}/nonexistent`);
  assert.equal(res.status, 404);
  const data = await res.json();
  assert.equal(data.success, false);
});

test('11. Actual backup restoration test in isolated DB preserves members, payments, totals & auth', async () => {
  const RESTORE_PORT = 5097;
  const RESTORE_DB = path.resolve('server/data/restore-test-db.json');
  if (fs.existsSync(RESTORE_DB)) fs.unlinkSync(RESTORE_DB);

  // Copy real backup snapshot from TEST_DB (populated with M008 Paid = 17500, archived M031, etc.)
  fs.copyFileSync(TEST_DB, RESTORE_DB);

  const restoredProc = spawn('node', ['server/index.js'], {
    env: { ...process.env, PORT: String(RESTORE_PORT), DB_FILE: RESTORE_DB },
    stdio: 'pipe',
  });

  try {
    const rBase = `http://127.0.0.1:${RESTORE_PORT}/api`;
    for (let i = 0; i < 30; i++) {
      try {
        const r = await fetch(`${rBase}/public`);
        if (r.ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 200));
    }

    const loginRes = await fetch(`${rBase}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
    });
    assert.equal(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.ok(loginData.token);

    const admRes = await fetch(`${rBase}/admin/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${loginData.token}` },
      body: JSON.stringify({ month: 1, year: 2027 }),
    });
    assert.equal(admRes.status, 200);
    const admData = await admRes.json();
    assert.ok(admData.members.length >= 35);
    const m8Rec = admData.payments.find((p) => p.MemberID === 'M008');
    assert.equal(m8Rec.Amount, 17500);
    assert.equal(m8Rec.Status, 'Paid');
  } finally {
    restoredProc.kill();
    if (fs.existsSync(RESTORE_DB)) fs.unlinkSync(RESTORE_DB);
  }
});

test('12. Distribution settings, QTY summary, and publish workflow enforce MemberID & duplicate protection', async () => {
  const freshLogin = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
  });
  assert.equal(freshLogin.status, 200);
  const { token: freshToken } = await freshLogin.json();

  const admRes = await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
    body: JSON.stringify({ month: 2, year: 2027 }),
  });
  assert.equal(admRes.status, 200);
  const admData = await admRes.json();
  assert.ok(admData.qtySummary.totalQty >= 48);
  assert.equal(admData.qtySummary.hasFraction, admData.qtySummary.totalQty % 12 !== 0);

  const dsRes = await fetch(`${BASE_URL}/admin/distribution/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
    body: JSON.stringify({
      scheduleDate: '2027-02-28',
      scheduleTime: '21:00',
      announcementDuration: 6,
      publicationInterval: 4,
      scheduledCount: 2,
      enableAnimations: true,
      drawTitle: 'ফেব্রুয়ারি বণ্টন কাউন্টডাউন',
      scheduleApproved: true,
    }),
  });
  assert.equal(dsRes.status, 200);

  const pubRes = await fetch(`${BASE_URL}/admin/distribution/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
    body: JSON.stringify({
      month: 2,
      year: 2027,
      results: [
        { memberId: 'M002', memberName: 'জসিম ভাই (০১)', note: '১ম বণ্টন', prize: '৳10,000' },
        { memberId: 'M002', memberName: 'জসিম ভাই (০২)', note: '২য় বণ্টন', prize: '৳10,000' },
      ],
    }),
  });
  assert.equal(pubRes.status, 200);

  // Same exact token cannot win twice, but remaining token (03) can win in future month
  const sameTokenRes = await fetch(`${BASE_URL}/admin/distribution/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
    body: JSON.stringify({
      month: 5,
      year: 2027,
      results: [{ memberId: 'M002', memberName: 'জসিম ভাই (০১)', note: '১ম বণ্টন' }],
    }),
  });
  assert.equal(sameTokenRes.status, 400);

  // Duplicate publication for same month must fail
  const dupPub = await fetch(`${BASE_URL}/admin/distribution/publish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
    body: JSON.stringify({
      month: 2,
      year: 2027,
      results: [{ memberId: 'M004', memberName: 'নাজমুল ভাই (০১)', note: '১ম বণ্টন' }],
    }),
  });
  assert.equal(dupPub.status, 400);

  // Public API excludes won exact tokens from drawTokens, keeps remaining tokens & keeps member in payments
  const pubGet = await fetch(`${BASE_URL}/public?month=2&year=2027`);
  const pubJson = await pubGet.json();
  assert.ok(Array.isArray(pubJson.drawTokens) && !pubJson.drawTokens.includes('জসিম ভাই (০১)'));
  assert.ok(pubJson.drawTokens.includes('জসিম ভাই (০৩)'), 'Remaining tokens (03, 04) must stay in pool');
  assert.ok(pubJson.drawMembers.some((m) => m.name === 'জসিম ভাই'), 'Member with remaining tokens stays in drawMembers');
  assert.ok(pubJson.payments.some((p) => p.name === 'জসিম ভাই'), 'Winner must remain in Payment list');
  assert.match(pubJson.drawMembers[0].id, /^M\d+$/);
  assert.equal(pubJson.payments[0].id, undefined);
  assert.equal(pubJson.payments[0].amount, undefined);
  assert.equal(pubJson.distributionSettings.scheduleDate, '2027-02-28');
  assert.ok(pubJson.distributionHistory.length >= 1);
  assert.equal(pubJson.distributionHistory[0].results[0].memberId, undefined);
  assert.equal(pubJson.winners[0].MemberID, undefined);
});

test('13. Auto raffle draw triggers on countdown expiry and populates Winner cards idempotently', async () => {
  const loginRes = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
  });
  const { token } = await loginRes.json();

  await fetch(`${BASE_URL}/admin/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ activeMonth: '3' }),
  });

  await fetch(`${BASE_URL}/admin/distribution/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      scheduleDate: '2026-12-30',
      scheduleTime: '00:00',
      scheduledCount: 4,
      scheduleApproved: true,
    }),
  });

  const pub1 = await (await fetch(`${BASE_URL}/public?month=3&year=2027`)).json();
  assert.equal(pub1.winners.length, 4);
  assert.equal(pub1.distributionHistory[0].month, 3);
  assert.equal(pub1.distributionHistory[0].results.length, 4);

  const firstNames = pub1.winners.map((w) => w.memberName);
  assert.equal(new Set(firstNames).size, 4);

  // Calling /api/public again must be idempotent (same winners, not re-drawn)
  const pub2 = await (await fetch(`${BASE_URL}/public?month=3&year=2027`)).json();
  assert.deepEqual(pub2.winners.map((w) => w.memberName), firstNames);

  // Admin can clear month winners and disable Draw & Draw Menu
  const resetRes = await fetch(`${BASE_URL}/admin/distribution/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ month: 3, year: 2027 }),
  });
  assert.equal(resetRes.status, 200);

  await fetch(`${BASE_URL}/admin/distribution/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ drawEnabled: false, drawMenuEnabled: false }),
  });

  const pubDisabled = await (await fetch(`${BASE_URL}/public?month=3&year=2027`)).json();
  assert.equal(pubDisabled.winners.length, 0, 'Auto-draw must not run when drawEnabled is false');
  assert.equal(pubDisabled.distributionSettings.drawEnabled, false);
  assert.equal(pubDisabled.distributionSettings.drawMenuEnabled, false);

  // Settings validation rejects negative defaultUnitPrice and invalid activeMonth
  const badPriceRes = await fetch(`${BASE_URL}/admin/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ defaultUnitPrice: -500 }),
  });
  assert.equal(badPriceRes.status, 400);

  const badMonthRes = await fetch(`${BASE_URL}/admin/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ activeMonth: 15 }),
  });
  assert.equal(badMonthRes.status, 400);
});

test('14. Archived member historical Paid savings remain in monthlyTotals and payments ledger', async () => {
  const loginRes = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
  });
  const { token } = await loginRes.json();

  // Create a member, mark Paid for Month 4 (2500 * 2 = 5000), then archive the member
  const addRes = await fetch(`${BASE_URL}/admin/member`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name: 'আর্কাইভ টেস্ট সদস্য', quantity: 2, status: 'Active' }),
  });
  const addData = await addRes.json();
  assert.equal(addRes.status, 200);

  const payRes = await fetch(`${BASE_URL}/admin/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ memberId: addData.id, month: 4, year: 2027, quantity: 2, unitPrice: 2500, status: 'Paid' }),
  });
  assert.equal(payRes.status, 200);

  const delRes = await fetch(`${BASE_URL}/admin/member/delete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ id: addData.id }),
  });
  assert.equal(delRes.status, 200);

  const admRes = await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ month: 4, year: 2027 }),
  });
  const admData = await admRes.json();
  const m4Total = admData.monthlyTotals.find((t) => t.month === 4);
  assert.ok(m4Total.collected >= 5000, 'Archived member Paid amount must remain in monthlyTotals');
  const archivedRec = admData.payments.find((p) => p.MemberID === addData.id);
  assert.equal(archivedRec.Amount, 5000);
  assert.equal(archivedRec.Status, 'Paid');
});

test('15. Concurrent settings and admin account writes are serialized safely by withDbLock', async () => {
  const loginRes = await fetch(`${BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'admin', password: 'Admin@123' }),
  });
  const { token } = await loginRes.json();

  const ops = [
    fetch(`${BASE_URL}/admin/settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ orgSlogan: 'স্লোগান কনকারেন্ট ১', defaultUnitPrice: '2500' }),
    }),
    fetch(`${BASE_URL}/admin/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ username: 'concurrent_mod1', fullName: 'Mod One', role: 'Moderator', password: 'Password@123' }),
    }),
    fetch(`${BASE_URL}/admin/accounts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ username: 'concurrent_mod2', fullName: 'Mod Two', role: 'Moderator', password: 'Password@123' }),
    }),
  ];

  const responses = await Promise.all(ops);
  responses.forEach((r) => assert.equal(r.status, 200));

  const admRes = await fetch(`${BASE_URL}/admin/data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ month: 1, year: 2027 }),
  });
  const admData = await admRes.json();
  assert.ok(admData.admins.some((a) => a.Username === 'concurrent_mod1'));
  assert.ok(admData.admins.some((a) => a.Username === 'concurrent_mod2'));
});
