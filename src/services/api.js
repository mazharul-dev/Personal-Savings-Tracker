const API_BASE = import.meta.env.VITE_API_URL || '/api';

export async function fetchPublicDashboard(month, year) {
  const params = new URLSearchParams();
  if (month) params.set('month', String(month));
  if (year) params.set('year', String(year));
  const qs = params.toString() ? `?${params.toString()}` : '';
  const res = await fetch(`${API_BASE}/public${qs}`, { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'সার্ভার থেকে তথ্য লোড করা যায়নি।');
  }
  return data;
}

export async function verifySession(token) {
  if (!token) return { success: false };
  try {
    const res = await fetch(`${API_BASE}/verify`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return await res.json();
  } catch {
    return { success: false };
  }
}

const ACTION_ROUTES = {
  login: { method: 'POST', path: '/login' },
  logout: { method: 'POST', path: '/logout' },
  getAdminData: { method: 'POST', path: '/admin/data' },
  saveMember: { method: 'POST', path: '/admin/member' },
  deleteMember: { method: 'POST', path: '/admin/member/delete' },
  savePayment: { method: 'POST', path: '/admin/payment' },
  saveWinners: { method: 'POST', path: '/admin/winners' },
  saveDistributionSettings: { method: 'POST', path: '/admin/distribution/settings' },
  publishDistribution: { method: 'POST', path: '/admin/distribution/publish' },
  resetDistribution: { method: 'POST', path: '/admin/distribution/reset' },
  saveSettings: { method: 'POST', path: '/admin/settings' },
  saveAdminAccount: { method: 'POST', path: '/admin/accounts' },
  exportBackup: { method: 'GET', path: '/admin/backup' },
};

export async function postGasAction(action, payload = {}, token = '') {
  const route = ACTION_ROUTES[action];
  if (!route) throw new Error(`Unknown action: ${action}`);

  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const options = {
    method: route.method,
    headers,
  };
  if (route.method !== 'GET') {
    options.body = JSON.stringify(payload);
  }

  const res = await fetch(`${API_BASE}${route.path}`, options);
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || 'সার্ভারের সাথে যোগাযোগ ব্যর্থ হয়েছে।');
  }
  return data;
}
