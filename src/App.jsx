import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PublicHome from './pages/PublicHome';
import { fetchPublicDashboard, postGasAction, verifySession } from './services/api';

const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

export default function App() {
  const [publicData, setPublicData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('app_theme') === 'dark');
  const [token, setToken] = useState(() => sessionStorage.getItem('admin_session_token') || '');
  const [adminUser, setAdminUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [toasts, setToasts] = useState([]);

  function showToast(message, type = 'info') {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  }

  function applyBranding(s) {
    if (!s) return;
    const root = document.documentElement.style;
    if (s.primaryColor) root.setProperty('--color-primary', s.primaryColor);
    if (s.royalColor) root.setProperty('--color-royal', s.royalColor);
    if (s.accentColor) root.setProperty('--color-accent', s.accentColor);
    if (s.secondaryColor) root.setProperty('--color-secondary', s.secondaryColor);
    if (s.orgName) document.title = s.orgName;
  }

  async function loadPublic(notify = false) {
    setLoading(true);
    try {
      const res = await fetchPublicDashboard();
      setPublicData(res);
      applyBranding(res.settings);
      if (notify) showToast('তথ্য হালনাগাদ হয়েছে।', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('app_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    loadPublic(false);
    let lastSync = Date.now();

    // Instant cross-tab sync when Admin makes an update in the same browser
    let bc = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel('uttoron_public_sync');
      bc.onmessage = () => {
        lastSync = Date.now();
        loadPublic(false);
      };
    }

    // Lightweight cross-device sync when tab becomes visible (>30s) or network reconnects
    const onVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastSync > 30000) {
        lastSync = Date.now();
        loadPublic(false);
      }
    };
    const onOnline = () => {
      lastSync = Date.now();
      loadPublic(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    return () => {
      if (bc) bc.close();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  useEffect(() => {
    async function check() {
      if (!token) {
        setCheckingAuth(false);
        return;
      }
      const res = await verifySession(token);
      if (res && res.success) setAdminUser(res.user);
      else {
        setToken('');
        sessionStorage.removeItem('admin_session_token');
      }
      setCheckingAuth(false);
    }
    check();
  }, [token]);

  async function handleLogout() {
    try {
      if (token) await postGasAction('logout', {}, token);
    } catch (_) {}
    setToken('');
    setAdminUser(null);
    sessionStorage.removeItem('admin_session_token');
    showToast('নিরাপদভাবে লগআউট সম্পন্ন হয়েছে।', 'success');
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-sm text-slate-500">লোড হচ্ছে...</div>}>
      <Routes>
        <Route
          path="/"
          element={
            <PublicHome
              data={publicData}
              loading={loading}
              darkMode={darkMode}
              onToggleTheme={() => setDarkMode((d) => !d)}
              onRefresh={() => loadPublic(true)}
            />
          }
        />
        <Route
          path="/admin/login"
          element={
            token && adminUser ? (
              <Navigate to="/admin" replace />
            ) : (
              <AdminLogin
                settings={publicData?.settings}
                showToast={showToast}
                onLoginSuccess={(newToken, user) => {
                  setToken(newToken);
                  setAdminUser(user);
                  sessionStorage.setItem('admin_session_token', newToken);
                  showToast(`স্বাগতম, ${user.fullName}`, 'success');
                }}
              />
            )
          }
        />
        <Route
          path="/admin/*"
          element={
            checkingAuth ? (
              <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">সেশন যাচাই করা হচ্ছে...</div>
            ) : token && adminUser ? (
              <AdminDashboard
                token={token}
                user={adminUser}
                darkMode={darkMode}
                onToggleTheme={() => setDarkMode((d) => !d)}
                onLogout={handleLogout}
                onBrandingUpdated={(s) => {
                  applyBranding(s);
                  loadPublic(false);
                }}
                showToast={showToast}
              />
            ) : (
              <Navigate to="/admin/login" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>

      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`px-4 py-3 rounded-xl text-white text-sm shadow-lg ${t.type === 'error' ? 'bg-red-600' : t.type === 'success' ? 'bg-emerald-700' : 'bg-royal'}`}>
            {t.message}
          </div>
        ))}
      </div>
    </BrowserRouter>
  );
}
