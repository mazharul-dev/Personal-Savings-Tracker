import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Wallet, Calendar, ArrowLeftRight, BarChart3,
  Megaphone, Palette, Settings, ShieldCheck, History, LogOut,
  Plus, Download, X, Sun, Moon, ExternalLink, Trophy, Menu, Sparkles, AlertTriangle, Eye, CheckCircle2
} from 'lucide-react';
import { postGasAction } from '../services/api';

const ORDINALS_BN = ['১ম', '২য়', '৩য়', '৪র্থ', '৫ম', '৬ষ্ঠ', '৭ম', '৮ম'];
const getBnOrdinal = (idx) => `${ORDINALS_BN[idx] || (idx + 1)} বিজয়ী`;

const MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

const SIDEBAR_MENUS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'payments', label: 'Payments', icon: Wallet },
  { id: 'distribution', label: 'Distribution', icon: Sparkles },
  { id: 'monthly', label: 'Winner', icon: Trophy },
  { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'notice', label: 'Notice', icon: Megaphone },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'admins', label: 'Admins', icon: ShieldCheck },
  { id: 'logs', label: 'Activity Logs', icon: History },
];

export default function AdminDashboard({
  token,
  user,
  darkMode,
  onToggleTheme,
  onLogout,
  onBrandingUpdated,
  showToast,
}) {
  const navigate = useNavigate();
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState(2027);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [loading, setLoading] = useState(true);

  const [adminData, setAdminData] = useState({ members: [], payments: [], winners: [], admins: [], logs: [], settings: {} });
  const [memberModal, setMemberModal] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null);
  const [adminModal, setAdminModal] = useState(null);
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [paymentSearch, setPaymentSearch] = useState('');
  const [winnersForm, setWinnersForm] = useState([
    { memberName: '', note: getBnOrdinal(0), prize: '' },
    { memberName: '', note: getBnOrdinal(1), prize: '' },
    { memberName: '', note: getBnOrdinal(2), prize: '' },
    { memberName: '', note: getBnOrdinal(3), prize: '' },
  ]);
  const [settingsForm, setSettingsForm] = useState({
    orgName: 'উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারি-২০২৭',
    orgSlogan: 'সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে',
    logoUrl: '/logo.png',
    primaryColor: '#804483',
    royalColor: '#35203F',
    footerText: '© উত্তরণ',
    defaultUnitPrice: '2500',
    activeMonth: '1',
    drawTargetDate: '',
    drawTitle: 'পরবর্তী ড্র শুরু হতে বাকি',
  });
  const [distSettingsForm, setDistSettingsForm] = useState({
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
  });
  const [distResultsForm, setDistResultsForm] = useState([0, 1, 2, 3].map((i) => ({
    memberId: '',
    note: getBnOrdinal(i),
    prize: '',
  })));
  const [showDistPreview, setShowDistPreview] = useState(false);

  function notifyPublicTabs() {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('uttoron_public_sync');
      bc.postMessage({ updatedAt: Date.now() });
      bc.close();
    }
  }

  async function loadAdminData(m = month, y = year) {
    setLoading(true);
    try {
      const res = await postGasAction('getAdminData', { month: m, year: y }, token);
      setAdminData(res);
      const s = res.settings || {};
      setSettingsForm({
        orgName: s.orgName || 'উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারি-২০২৭',
        orgSlogan: s.orgSlogan || 'সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে',
        logoUrl: s.logoUrl || '/logo.png',
        primaryColor: s.primaryColor || '#804483',
        royalColor: s.royalColor || '#35203F',
        footerText: s.footerText || '© উত্তরণ',
        defaultUnitPrice: s.defaultUnitPrice || '2500',
        activeMonth: String(s.activeMonth || month),
        drawTargetDate: s.drawTargetDate || '',
        drawTitle: s.drawTitle || 'পরবর্তী ড্র শুরু হতে বাকি',
      });
      const ds = res.distributionSettings || {};
      const slotCount = Number(ds.scheduledCount || 4);
      setDistSettingsForm({
        scheduleDate: ds.scheduleDate || '',
        scheduleTime: ds.scheduleTime || '20:00',
        announcementDuration: Number(ds.announcementDuration || 5),
        publicationInterval: Number(ds.publicationInterval || 3),
        scheduledCount: slotCount,
        scrollSpeed: Number(ds.scrollSpeed || 30),
        enableAnimations: ds.enableAnimations !== false,
        reducedMotionMode: Boolean(ds.reducedMotionMode),
        drawEnabled: ds.drawEnabled !== false,
        drawMenuEnabled: ds.drawMenuEnabled !== false,
        drawTitle: ds.drawTitle || s.drawTitle || 'পরবর্তী ড্র শুরু হতে বাকি',
        drawCompletedMessage: ds.drawCompletedMessage || 'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।',
        scheduleApproved: Boolean(ds.scheduleApproved),
      });
      setDistResultsForm((prev) => Array.from({ length: slotCount }, (_, i) => ({
        memberId: prev[i]?.memberId || '',
        note: prev[i]?.note || getBnOrdinal(i),
        prize: prev[i]?.prize || '',
      })));
      const w = res.winners || [];
      if (w.length > 0) {
        setWinnersForm(w.map((item, i) => ({
          memberName: item.memberName || '',
          note: item.note || getBnOrdinal(i),
          prize: item.prize || '',
        })));
      } else {
        setWinnersForm([0, 1, 2, 3].map((i) => ({
          memberName: '',
          note: getBnOrdinal(i),
          prize: '',
        })));
      }
    } catch (err) {
      showToast(err.message, 'error');
      if (err.message.includes('UNAUTHORIZED')) onLogout();
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData(month, year);
  }, [month, year]);

  async function handleQuickToggle(m, existing) {
    const qty = existing ? Number(existing.Quantity) : Number(m.Quantity || 1);
    const unit = existing ? Number(existing.UnitPrice) : Number(settingsForm.defaultUnitPrice || 2500);
    const nextStatus = existing && existing.Status === 'Paid' ? 'Due' : 'Paid';
    try {
      const res = await postGasAction('savePayment', { memberId: m.ID, month, year, quantity: qty, unitPrice: unit, status: nextStatus }, token);
      showToast(res.message, 'success');
      notifyPublicTabs();
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveMember(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('saveMember', memberModal, token);
      showToast(res.message, 'success');
      setMemberModal(null);
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleDeleteMember(m) {
    setDeleteConfirm(m);
  }

  async function confirmDeleteMember() {
    if (!deleteConfirm) return;
    try {
      const res = await postGasAction('deleteMember', { id: deleteConfirm.ID }, token);
      showToast(res.message, 'success');
      setDeleteConfirm(null);
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
      setDeleteConfirm(null);
    }
  }

  async function handleSavePayment(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('savePayment', { ...paymentModal, month, year }, token);
      showToast(res.message, 'success');
      setPaymentModal(null);
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveWinners(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('saveWinners', { month, year, winners: winnersForm }, token);
      showToast(res.message, 'success');
      notifyPublicTabs();
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('saveSettings', settingsForm, token);
      showToast(res.message, 'success');
      onBrandingUpdated(settingsForm);
      notifyPublicTabs();
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveDistributionSettings(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('saveDistributionSettings', distSettingsForm, token);
      showToast(res.message, 'success');
      notifyPublicTabs();
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handlePublishDistribution(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('publishDistribution', {
        month,
        year,
        results: distResultsForm,
      }, token);
      showToast(res.message, 'success');
      notifyPublicTabs();
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleSaveAdmin(e) {
    e.preventDefault();
    try {
      const res = await postGasAction('saveAdminAccount', adminModal, token);
      showToast(res.message, 'success');
      setAdminModal(null);
      loadAdminData(month, year);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleExportBackup() {
    try {
      const res = await postGasAction('exportBackup', {}, token);
      const blob = new Blob([JSON.stringify(res.backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `uttoron-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('রিপোর্ট এক্সপোর্ট সম্পন্ন।', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  const members = adminData.members || [];
  const activeMembers = members.filter((m) => m.Status === 'Active');
  const paymentMap = {};
  (adminData.payments || []).forEach((p) => { paymentMap[p.MemberID] = p; });
  const paidMembers = activeMembers.filter((m) => paymentMap[m.ID]?.Status === 'Paid');
  const totalCollected = (adminData.payments || [])
    .filter((p) => p.Status === 'Paid')
    .reduce((sum, p) => sum + Number(p.Amount || 0), 0);

  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  const toBnNum = (n) => String(n).padStart(2, '0').split('').map((d) => bnDigits[Number(d)] || d).join('');
  const tokenOptions = activeMembers.flatMap((m) => {
    const qty = Number(m.Quantity || 1);
    if (qty <= 1) return [m.Name];
    return Array.from({ length: qty }, (_, i) => `${m.Name} (${toBnNum(i + 1)})`);
  });

  const usedInOtherMonths = new Set(
    (adminData.allWinners || [])
      .filter((w) => Number(w.Month) !== month)
      .map((w) => w.memberName)
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC] dark:bg-[#0F111A] p-3 sm:p-5">
      <div className="max-w-7xl mx-auto">
        {/* Top Dark Royal Purple Management Console Header */}
        <header className="rounded-2xl bg-[#1E1428] text-white px-3 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-2 shadow-lg mb-5">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button onClick={() => setMobileMenu((v) => !v)} className="md:hidden p-1.5 rounded-lg bg-white/10 shrink-0" aria-label="Toggle menu">
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex w-9 h-9 rounded-xl bg-white/10 items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-gold" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm sm:text-lg leading-tight truncate">উত্তরণ Admin</h1>
              <p className="text-[10px] sm:text-[11px] text-white/70 truncate">Management Console</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button onClick={() => navigate('/')} title="Public Site" className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs flex items-center gap-1">
              <ExternalLink className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Public</span>
            </button>
            <button onClick={onToggleTheme} title="Theme" aria-label="Theme" className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center">
              {darkMode ? <Sun className="w-4 h-4 text-gold" /> : <Moon className="w-4 h-4" />}
            </button>
            <button onClick={onLogout} title="Logout" aria-label="Logout" className="w-8 h-8 rounded-xl bg-red-500/20 text-red-300 hover:bg-red-500/30 flex items-center justify-center">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-5 items-start">
          {/* Sidebar */}
          <aside className={`${mobileMenu ? 'block' : 'hidden'} md:block w-full md:w-56 bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shrink-0 shadow-sm`}>
            <div className="space-y-1">
              {SIDEBAR_MENUS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setMobileMenu(false); }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition ${
                      active ? 'bg-[#804483]/10 text-[#804483] font-semibold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1E2233]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 w-full min-w-0 space-y-5">
            {loading ? (
              <div className="h-40 rounded-2xl skeleton" />
            ) : (
              <>
                {activeTab === 'dashboard' && (() => {
                  const totals = (adminData.monthlyTotals && adminData.monthlyTotals.length === 12)
                    ? adminData.monthlyTotals
                    : Array.from({ length: 12 }, (_, idx) => ({ month: idx + 1, collected: idx + 1 === month ? totalCollected : 0 }));
                  const maxVal = Math.max(...totals.map((t) => t.collected), 1);
                  const chartW = 660;
                  const chartH = 120;
                  const pts = totals.map((t, i) => {
                    const x = 20 + (i * (chartW - 40)) / 11;
                    const y = chartH - 15 - ((t.collected / maxVal) * (chartH - 35));
                    return { x, y, ...t };
                  });
                  const polylineStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
                  const areaStr = `M ${pts[0].x} ${chartH} ` + pts.map((p) => `L ${p.x} ${p.y}`).join(' ') + ` L ${pts[pts.length - 1].x} ${chartH} Z`;
                  const dueCount = activeMembers.length - paidMembers.length;
                  const pct = activeMembers.length > 0 ? Math.round((paidMembers.length / activeMembers.length) * 100) : 0;

                  return (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold">Overview</h2>
                      <p className="text-xs text-slate-500">Welcome, {user?.fullName || 'Administrator'}</p>
                    </div>

                    {/* Dynamic Monthly Collection Infographic */}
                    <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div>
                          <div className="text-xs text-slate-500">Monthly Collection ({MONTHS[month - 1]})</div>
                          <div className="text-2xl font-bold mt-1 text-[#804483] dark:text-white">৳{totalCollected.toLocaleString('en-US')}</div>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 font-semibold">Paid: {paidMembers.length}</span>
                          <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-600 font-semibold">Due: {dueCount}</span>
                          <span className="px-3 py-1 rounded-full bg-[#804483]/10 text-[#804483] font-semibold">{pct}% Collected</span>
                        </div>
                      </div>

                      <svg viewBox={`0 0 ${chartW} ${chartH + 22}`} className="w-full h-40 overflow-visible">
                        <defs>
                          <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#804483" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#804483" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={areaStr} fill="url(#chartGrad)" />
                        <polyline fill="none" stroke="#804483" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" points={polylineStr} />
                        {pts.map((p) => (
                          <g key={p.month} className="cursor-pointer" onClick={() => setMonth(p.month)}>
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={p.month === month ? 6 : 4}
                              fill={p.month === month ? '#D4A017' : '#804483'}
                              stroke="#fff"
                              strokeWidth="2"
                            >
                              <title>{`${MONTHS[p.month - 1]}: ৳${p.collected.toLocaleString('en-US')}`}</title>
                            </circle>
                            <text
                              x={p.x}
                              y={chartH + 16}
                              textAnchor="middle"
                              fontSize="9"
                              fill={p.month === month ? '#804483' : '#94A3B8'}
                              fontWeight={p.month === month ? '700' : '400'}
                            >
                              {MONTHS[p.month - 1].slice(0, 3)}
                            </text>
                          </g>
                        ))}
                      </svg>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-2.5">
                      <h3 className="text-sm font-semibold mb-2">Quick Actions</h3>
                      <button onClick={() => { setActiveTab('members'); setMemberModal({ id: '', name: '', quantity: 1, status: 'Active' }); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2233] text-sm text-left">
                        <Plus className="w-4 h-4 text-[#804483]" /> Add Member
                      </button>
                      <button onClick={() => setActiveTab('payments')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2233] text-sm text-left">
                        <Wallet className="w-4 h-4 text-[#804483]" /> Record Payment
                      </button>
                      <button onClick={() => setActiveTab('monthly')} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2233] text-sm text-left">
                        <Calendar className="w-4 h-4 text-[#804483]" /> Generate Month & Winners
                      </button>
                      <button onClick={handleExportBackup} className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-[#1E2233] text-sm text-left">
                        <Download className="w-4 h-4 text-[#804483]" /> Export Report
                      </button>
                    </div>
                  </div>
                  );
                })()}

                {activeTab === 'payments' && (() => {
                  const unitDefault = Number(settingsForm.defaultUnitPrice || 2500);
                  const paymentRows = activeMembers.map((m) => {
                    const p = paymentMap[m.ID];
                    const qty = p ? Number(p.Quantity) : Number(m.Quantity || 1);
                    const unit = p ? Number(p.UnitPrice) : unitDefault;
                    const amt = p ? Number(p.Amount) : (qty * unit);
                    const st = p && p.Status === 'Paid' ? 'Paid' : 'Due';
                    return { m, p, qty, unit, amt, st };
                  });
                  const paidRows = paymentRows.filter((r) => r.st === 'Paid');
                  const dueRows = paymentRows.filter((r) => r.st === 'Due');
                  const paidAmt = paidRows.reduce((s, r) => s + r.amt, 0);
                  const dueAmt = dueRows.reduce((s, r) => s + r.amt, 0);
                  const totalTargetAmt = paidAmt + dueAmt;
                  const pct = paymentRows.length > 0 ? Math.round((paidRows.length / paymentRows.length) * 100) : 0;

                  const filteredRows = paymentRows.filter((r) => {
                    const matchFilter = paymentFilter === 'All' || r.st === paymentFilter;
                    const q = paymentSearch.trim().toLowerCase();
                    const matchSearch = !q || r.m.Name.toLowerCase().includes(q);
                    return matchFilter && matchSearch;
                  });

                  return (
                  <div className="space-y-5">
                    {/* Info Graphic Summary */}
                    <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="p-4 rounded-xl bg-gradient-to-br from-[#804483] to-[#35203F] text-white">
                          <div className="text-xs text-white/75">মোট লক্ষ্য ({MONTHS[month - 1]})</div>
                          <div className="text-xl font-bold mt-1">৳{totalTargetAmt.toLocaleString('en-US')}</div>
                          <div className="text-[11px] text-white/75 mt-0.5">{paymentRows.length} জন সদস্য</div>
                        </div>
                        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                          <div className="text-xs text-emerald-700 dark:text-emerald-400">Paid (পরিশোধিত)</div>
                          <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">৳{paidAmt.toLocaleString('en-US')}</div>
                          <div className="text-[11px] text-emerald-600/80 mt-0.5">{paidRows.length} জন সদস্য</div>
                        </div>
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                          <div className="text-xs text-red-700 dark:text-red-400">Due (বকেয়া)</div>
                          <div className="text-xl font-bold text-red-600 dark:text-red-400 mt-1">৳{dueAmt.toLocaleString('en-US')}</div>
                          <div className="text-[11px] text-red-500/80 mt-0.5">{dueRows.length} জন সদস্য</div>
                        </div>
                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
                          <div className="text-xs text-amber-700 dark:text-amber-400">সংগ্রহের হার</div>
                          <div className="text-xl font-bold text-amber-700 dark:text-amber-300 mt-1">{pct}%</div>
                          <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 mt-2 overflow-hidden">
                            <div className="h-full rounded-full bg-[#804483] transition-all duration-300" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-5">
                      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                        <div>
                          <h3 className="font-semibold">Payments — {MONTHS[month - 1]}</h3>
                          <p className="text-xs text-slate-500">পাবলিক পেজে কোন মাসের টাকা দেখাবে তা এখান থেকে নির্ধারণ করুন।</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-1.5 rounded-xl border text-xs bg-slate-50 dark:bg-[#1E2233]">
                            {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                          </select>
                          <button
                            onClick={async () => {
                              const updated = { ...settingsForm, activeMonth: String(month) };
                              setSettingsForm(updated);
                              await postGasAction('saveSettings', updated, token);
                              onBrandingUpdated(updated);
                              showToast(`${MONTHS[month - 1]} মাসকে পাবলিক পেজের চলতি মাস করা হয়েছে।`, 'success');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-medium"
                          >
                            {Number(settingsForm.activeMonth) === month ? '✓ চলতি মাস (Public)' : 'পাবলিক মাসে সেট করুন'}
                          </button>
                        </div>
                      </div>

                      {/* Paid / Due Filter & Search */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <input
                          type="text"
                          value={paymentSearch}
                          onChange={(e) => setPaymentSearch(e.target.value)}
                          placeholder="সদস্যের নাম দিয়ে খুঁজুন..."
                          className="px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm max-w-xs w-full"
                        />
                        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#1E2233] p-1 rounded-xl self-start">
                          <button
                            onClick={() => setPaymentFilter('All')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${paymentFilter === 'All' ? 'bg-white dark:bg-[#171A26] shadow-sm' : 'text-slate-500'}`}
                          >
                            All ({paymentRows.length})
                          </button>
                          <button
                            onClick={() => setPaymentFilter('Paid')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${paymentFilter === 'Paid' ? 'bg-white dark:bg-[#171A26] shadow-sm text-emerald-600' : 'text-emerald-600/80'}`}
                          >
                            Paid ({paidRows.length})
                          </button>
                          <button
                            onClick={() => setPaymentFilter('Due')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${paymentFilter === 'Due' ? 'bg-white dark:bg-[#171A26] shadow-sm text-red-600' : 'text-red-500/80'}`}
                          >
                            Due ({dueRows.length})
                          </button>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="text-xs uppercase text-slate-500 border-b">
                            <tr><th className="py-2 px-3">#</th><th className="py-2 px-3">সদস্য</th><th className="py-2 px-3">Qty</th><th className="py-2 px-3">মোট টাকা</th><th className="py-2 px-3">Status</th><th className="py-2 px-3">Action</th></tr>
                          </thead>
                          <tbody className="divide-y">
                            {filteredRows.map(({ m, p, qty, unit, amt, st }, idx) => (
                              <tr key={m.ID}>
                                <td className="py-2.5 px-3 text-xs text-slate-400">{idx + 1}</td>
                                <td className="py-2.5 px-3 font-medium">{m.Name}</td>
                                <td className="py-2.5 px-3">{qty}</td>
                                <td className="py-2.5 px-3 font-semibold">৳{amt.toLocaleString('en-US')}</td>
                                <td className="py-2.5 px-3"><span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st === 'Paid' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-600'}`}>{st}</span></td>
                                <td className="py-2.5 px-3 flex gap-2">
                                  <button onClick={() => handleQuickToggle(m, p)} className={`px-3 py-1 rounded-lg text-xs text-white ${st === 'Paid' ? 'bg-slate-600' : 'bg-[#804483]'}`}>
                                    {st === 'Paid' ? 'Mark Due' : 'Mark Paid'}
                                  </button>
                                  <button onClick={() => setPaymentModal({ memberId: m.ID, memberName: m.Name, quantity: qty, unitPrice: unit, status: st })} className="px-2.5 py-1 rounded-lg border text-xs">Edit</button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                  );
                })()}

                {activeTab === 'members' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-5">
                    <div className="flex justify-between mb-4">
                      <h3 className="font-semibold">Members ({members.length})</h3>
                      <button onClick={() => setMemberModal({ id: '', name: '', quantity: 1, status: 'Active' })} className="px-4 py-2 rounded-xl bg-[#804483] text-white text-xs">+ Add Member</button>
                    </div>
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs uppercase text-slate-500 border-b"><tr><th className="py-2 px-3">ID</th><th className="py-2 px-3">নাম</th><th className="py-2 px-3">Qty</th><th className="py-2 px-3">Action</th></tr></thead>
                      <tbody className="divide-y">{members.map((m) => (
                        <tr key={m.ID}>
                          <td className="py-2.5 px-3 text-xs font-mono">{m.ID}</td>
                          <td className="py-2.5 px-3 font-medium">{m.Name}</td>
                          <td className="py-2.5 px-3">{m.Quantity || 1}</td>
                          <td className="py-2.5 px-3 flex gap-2">
                            <button onClick={() => setMemberModal({ id: m.ID, name: m.Name, quantity: m.Quantity || 1, status: m.Status })} className="px-2.5 py-1 rounded-lg border text-xs hover:border-[#804483]">Edit</button>
                            <button onClick={() => handleDeleteMember(m)} className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-600 text-xs hover:bg-red-600 hover:text-white transition">Delete</button>
                          </td>
                        </tr>
                      ))}</tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'distribution' && (() => {
                  const qtySummary = adminData?.qtySummary || {
                    totalQty: activeMembers.reduce((s, m) => s + Number(m.Quantity || 0), 0),
                    monthlyAllocation: activeMembers.reduce((s, m) => s + Number(m.Quantity || 0), 0) / 12,
                    hasFraction: activeMembers.reduce((s, m) => s + Number(m.Quantity || 0), 0) % 12 !== 0,
                    activeMemberCount: activeMembers.length,
                  };
                  const distHistory = adminData?.distributionHistory || [];
                  const usedWinnerIds = new Set((adminData?.allWinners || []).map((w) => w.MemberID).filter(Boolean));
                  const usedWinnerNames = new Set((adminData?.allWinners || []).map((w) => w.memberName).filter(Boolean));

                  return (
                    <div className="space-y-6">
                      {/* QTY Management & Annual Reference */}
                      <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#D4A017]" /> Members QTY & Annual Distribution Reference
                          </h3>
                          <span className="text-xs px-3 py-1 rounded-full bg-[#804483]/10 text-[#804483] dark:text-[#D4A017] font-medium">
                            Active Members: {qtySummary.activeMemberCount}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1E2233] border border-slate-200/80 dark:border-slate-700/60">
                            <div className="text-xs text-slate-500">Total QTY (Sum of Active Members)</div>
                            <div className="text-2xl font-bold text-[#35203F] dark:text-white mt-1">{qtySummary.totalQty}</div>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1E2233] border border-slate-200/80 dark:border-slate-700/60">
                            <div className="text-xs text-slate-500">Monthly Allocation (Total QTY / 12)</div>
                            <div className="text-2xl font-bold text-[#804483] dark:text-[#D4A017] mt-1">
                              {Number.isInteger(qtySummary.monthlyAllocation)
                                ? qtySummary.monthlyAllocation
                                : Number(qtySummary.monthlyAllocation.toFixed(4))}
                            </div>
                          </div>
                          <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#1E2233] border border-slate-200/80 dark:border-slate-700/60">
                            <div className="text-xs text-slate-500">Balance Status</div>
                            <div className={`text-sm font-semibold mt-2 inline-flex items-center gap-1.5 ${qtySummary.hasFraction ? 'text-amber-600' : 'text-[#6b7010] dark:text-[#B1B72E]'}`}>
                              {qtySummary.hasFraction ? (
                                <><AlertTriangle className="w-4 h-4" /> ভগ্নাংশ রয়েছে (Approval Required)</>
                              ) : (
                                <><CheckCircle2 className="w-4 h-4" /> সুষম (Exact 12-Month Split)</>
                              )}
                            </div>
                          </div>
                        </div>

                        {qtySummary.hasFraction && (
                          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-700/60 text-xs sm:text-sm text-amber-900 dark:text-amber-200 space-y-2">
                            <div className="font-semibold flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                              <span>সতর্কবার্তা: মোট QTY ({qtySummary.totalQty}) ১২ দিয়ে নিঃশেষে বিভাজ্য নয় ({qtySummary.monthlyAllocation.toFixed(4)} / মাস)।</span>
                            </div>
                            <label className="flex items-center gap-2 cursor-pointer font-medium">
                              <input
                                type="checkbox"
                                checked={distSettingsForm.scheduleApproved}
                                onChange={(e) => setDistSettingsForm({ ...distSettingsForm, scheduleApproved: e.target.checked })}
                                className="rounded"
                              />
                              <span>আমি সুষম বার্ষিক বণ্টন পরিকল্পনা অনুমোদন করছি (ফলাফল প্রকাশের জন্য আবশ্যক)</span>
                            </label>
                          </div>
                        )}
                      </div>

                      {/* Distribution Settings */}
                      <form onSubmit={handleSaveDistributionSettings} className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold">Distribution Settings</h3>
                          <button
                            type="button"
                            onClick={() => setShowDistPreview(!showDistPreview)}
                            className="px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#804483]"
                          >
                            <Eye className="w-3.5 h-3.5" /> {showDistPreview ? 'Hide Preview' : 'Preview Announcement'}
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <label className="text-xs text-slate-500">Schedule Date</label>
                            <input type="date" value={distSettingsForm.scheduleDate} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, scheduleDate: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Schedule Time (Asia/Dhaka)</label>
                            <input type="time" value={distSettingsForm.scheduleTime} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, scheduleTime: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Draw Title</label>
                            <input type="text" value={distSettingsForm.drawTitle} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, drawTitle: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div className="sm:col-span-2 lg:col-span-3">
                            <label className="text-xs text-slate-500">ড্র সম্পন্ন হওয়ার পরের বার্তা (Draw Completed Message)</label>
                            <input type="text" value={distSettingsForm.drawCompletedMessage} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, drawCompletedMessage: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Announcement Duration (sec)</label>
                            <input type="number" min={1} max={120} value={distSettingsForm.announcementDuration} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, announcementDuration: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Result Publication Interval (sec)</label>
                            <input type="number" min={1} max={60} value={distSettingsForm.publicationInterval} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, publicationInterval: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Member Scroll Speed (sec/loop)</label>
                            <input type="number" min={8} max={120} value={distSettingsForm.scrollSpeed} onChange={(e) => setDistSettingsForm({ ...distSettingsForm, scrollSpeed: Number(e.target.value) })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                          </div>
                          <div>
                            <label className="text-xs text-slate-500">Scheduled Distributions Count</label>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={distSettingsForm.scheduledCount}
                              onChange={(e) => {
                                const cnt = Math.max(1, Math.min(20, Number(e.target.value || 1)));
                                setDistSettingsForm({ ...distSettingsForm, scheduledCount: cnt });
                                setDistResultsForm((prev) => Array.from({ length: cnt }, (_, i) => ({
                                  memberId: prev[i]?.memberId || '',
                                  note: prev[i]?.note || getBnOrdinal(i),
                                  prize: prev[i]?.prize || '',
                                })));
                              }}
                              className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={distSettingsForm.drawEnabled}
                              onChange={(e) => setDistSettingsForm({ ...distSettingsForm, drawEnabled: e.target.checked })}
                              className="rounded"
                            />
                            <span>Draw Enable (স্বয়ংক্রিয় ড্র চালু)</span>
                          </label>
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={distSettingsForm.drawMenuEnabled}
                              onChange={(e) => setDistSettingsForm({ ...distSettingsForm, drawMenuEnabled: e.target.checked })}
                              className="rounded"
                            />
                            <span>Draw Menu Enable (পাবলিক Draw ট্যাব দেখান)</span>
                          </label>
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={distSettingsForm.enableAnimations}
                              onChange={(e) => setDistSettingsForm({ ...distSettingsForm, enableAnimations: e.target.checked })}
                              className="rounded"
                            />
                            <span>Enable animations & scrolling</span>
                          </label>
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                              type="checkbox"
                              checked={distSettingsForm.reducedMotionMode}
                              onChange={(e) => setDistSettingsForm({ ...distSettingsForm, reducedMotionMode: e.target.checked })}
                              className="rounded"
                            />
                            <span>Reduced-motion mode</span>
                          </label>
                        </div>

                        {showDistPreview && (
                          <div className="rounded-2xl p-5 text-white border-2 border-[#D4A017]/75 shadow-[0_0_24px_rgba(212,160,23,0.28)] bg-gradient-to-br from-[#35203F] to-[#804483] space-y-2">
                            <div className="inline-block px-3 py-1 rounded-full bg-[#D4A017] text-[#35203F] text-xs font-bold">
                              মাসিক বণ্টন ({MONTHS[month - 1]} {year})
                            </div>
                            <div className="text-base font-bold">{distSettingsForm.drawTitle}</div>
                            <div className="text-xs text-white/85">
                              Schedule: {distSettingsForm.scheduleDate || 'Not Set'} • {distSettingsForm.scheduleTime} (Asia/Dhaka) | Slots: {distSettingsForm.scheduledCount} | Scroll: {distSettingsForm.scrollSpeed}s | Duration: {distSettingsForm.announcementDuration}s
                            </div>
                          </div>
                        )}

                        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">
                          Save Distribution Settings
                        </button>
                      </form>

                      {/* Publish Distribution Results */}
                      <form onSubmit={handlePublishDistribution} className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold">Publish Distribution Results ({MONTHS[month - 1]} {year})</h3>
                          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-1.5 rounded-xl border text-xs bg-slate-50 dark:bg-[#1E2233]">
                            {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                          </select>
                        </div>

                        {distResultsForm.map((slot, i) => {
                          const selectedElsewhere = new Set(
                            distResultsForm.filter((_, idx) => idx !== i).map((s) => s.memberName || s.memberId).filter(Boolean)
                          );
                          const usedTokens = new Set((adminData?.allWinners || []).map((w) => w.memberName).filter(Boolean));
                          const options = tokenOptions.filter(
                            (tName) => tName === slot.memberName || (!usedTokens.has(tName) && !selectedElsewhere.has(tName))
                          );
                          return (
                            <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#1E2233]">
                              <select
                                value={slot.memberName || ''}
                                onChange={(e) => {
                                  const next = [...distResultsForm];
                                  next[i].memberName = e.target.value;
                                  setDistResultsForm(next);
                                }}
                                className="px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm"
                              >
                                <option value="">-- টোকেন #{i + 1} নির্বাচন করুন --</option>
                                {options.map((tName) => (
                                  <option key={tName} value={tName}>{tName}</option>
                                ))}
                              </select>
                              <input
                                type="text"
                                placeholder="নোট (যেমন: ১ম বিজয়ী)"
                                value={slot.note}
                                onChange={(e) => {
                                  const next = [...distResultsForm];
                                  next[i].note = e.target.value;
                                  setDistResultsForm(next);
                                }}
                                className="px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm"
                              />
                              <input
                                type="text"
                                placeholder="পুরস্কার / বিবরণ (ঐচ্ছিক)"
                                value={slot.prize}
                                onChange={(e) => {
                                  const next = [...distResultsForm];
                                  next[i].prize = e.target.value;
                                  setDistResultsForm(next);
                                }}
                                className="px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm"
                              />
                            </div>
                          );
                        })}

                        <div className="flex flex-wrap items-center gap-3">
                          <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#D4A017] text-[#35203F] font-semibold text-sm">
                            Publish Results
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const res = await postGasAction('resetDistribution', { month, year }, token);
                                showToast(res.message, 'success');
                                notifyPublicTabs();
                                loadAdminData(month, year);
                              } catch (err) {
                                showToast(err.message, 'error');
                              }
                            }}
                            className="px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-700/60 text-rose-600 dark:text-rose-400 text-sm font-medium hover:bg-rose-50 dark:hover:bg-rose-900/20"
                          >
                            Reset Month Draw (নতুন ড্র-এর জন্য রিসেট)
                          </button>
                        </div>
                      </form>

                      {/* Distribution History */}
                      <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 overflow-x-auto">
                        <h3 className="font-semibold mb-3">Distribution History</h3>
                        {distHistory.length === 0 ? (
                          <div className="text-sm text-slate-500">এখনো কোনো বণ্টন ফলাফল প্রকাশিত হয়নি।</div>
                        ) : (
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs uppercase text-slate-500 border-b">
                              <tr>
                                <th className="py-2 px-3">মাস / বছর</th>
                                <th className="py-2 px-3">প্রকাশের সময়</th>
                                <th className="py-2 px-3">প্রকাশকারী</th>
                                <th className="py-2 px-3">প্রাপক (Member ID)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {distHistory.map((h) => (
                                <tr key={h.id}>
                                  <td className="py-2.5 px-3 font-medium">{MONTHS[Number(h.month) - 1]} {h.year}</td>
                                  <td className="py-2.5 px-3 text-xs text-slate-500">{new Date(h.publishedAt).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}</td>
                                  <td className="py-2.5 px-3 text-xs">{h.publishedBy}</td>
                                  <td className="py-2.5 px-3 text-xs">
                                    {(h.results || []).map((r) => `${r.memberName} (${r.memberId})`).join(', ')}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        )}
                      </div>
                    </div>
                  );
                })()}

                {activeTab === 'monthly' && (
                  <form onSubmit={handleSaveWinners} className="bg-white dark:bg-[#171A26] border rounded-2xl p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold flex items-center gap-2"><Trophy className="w-5 h-5 text-[#D4A017]" /> Winner</h3>
                        <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-1.5 rounded-xl border text-xs bg-slate-50 dark:bg-[#1E2233]">
                          {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
                        </select>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWinnersForm([...winnersForm, { memberName: '', note: getBnOrdinal(winnersForm.length), prize: '' }])}
                        className="px-3 py-1.5 rounded-xl border text-xs font-medium hover:border-primary"
                      >
                        + কার্ড যোগ করুন
                      </button>
                    </div>
                    {winnersForm.map((w, i) => {
                      const usedInOtherCards = new Set(
                        winnersForm
                          .filter((_, idx) => idx !== i)
                          .map((item) => item.memberName)
                          .filter(Boolean)
                      );
                      const availableOptions = tokenOptions.filter(
                        (tName) => tName === w.memberName || (!usedInOtherMonths.has(tName) && !usedInOtherCards.has(tName))
                      );
                      return (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#1E2233]">
                        <select value={w.memberName} onChange={(e) => { const n = [...winnersForm]; n[i].memberName = e.target.value; setWinnersForm(n); }} className="px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm">
                          <option value="">-- বিজয়ী #{i + 1} নির্বাচন করুন --</option>
                          {availableOptions.map((tName) => <option key={tName} value={tName}>{tName}</option>)}
                        </select>
                        <input type="text" placeholder="নোট (যেমন: ১ম বিজয়ী)" value={w.note} onChange={(e) => { const n = [...winnersForm]; n[i].note = e.target.value; setWinnersForm(n); }} className="px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm" />
                        <div className="flex gap-2">
                          <input type="text" placeholder="পুরস্কার / বিবরণ (ঐচ্ছিক)" value={w.prize || ''} onChange={(e) => { const n = [...winnersForm]; n[i].prize = e.target.value; setWinnersForm(n); }} className="flex-1 px-3 py-2 rounded-xl border bg-white dark:bg-[#171A26] text-sm" />
                          {winnersForm.length > 1 && (
                            <button type="button" onClick={() => setWinnersForm(winnersForm.filter((_, idx) => idx !== i))} className="px-2.5 rounded-xl bg-red-500/10 text-red-600 text-xs">✕</button>
                          )}
                        </div>
                      </div>
                      );
                    })}
                    <div className="flex flex-wrap items-center gap-3">
                      <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">Save Monthly Winners</button>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await postGasAction('resetDistribution', { month, year }, token);
                            setWinnersForm([0, 1, 2, 3].map((i) => ({ memberName: '', note: getBnOrdinal(i), prize: '' })));
                            showToast(res.message, 'success');
                            notifyPublicTabs();
                            loadAdminData(month, year);
                          } catch (err) {
                            showToast(err.message, 'error');
                          }
                        }}
                        className="px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-700/60 text-rose-600 dark:text-rose-400 text-sm font-medium hover:bg-rose-50 dark:hover:bg-rose-900/20"
                      >
                        Clear Month Winners ({MONTHS[month - 1]} বিজয়ী ক্লিয়ার)
                      </button>
                    </div>
                  </form>
                )}

                {activeTab === 'notice' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-6 max-w-2xl space-y-4">
                    <h3 className="font-semibold">বকেয়া Reminder ও WhatsApp Group Notice ({MONTHS[month - 1]})</h3>
                    <textarea
                      readOnly
                      rows={8}
                      value={`আসসালামু আলাইকুম।\n${settingsForm.orgName} - ${MONTHS[month - 1]} মাসের বকেয়া তালিকা:\n${activeMembers.filter((m) => paymentMap[m.ID]?.Status !== 'Paid').map((m, i) => `${i + 1}. ${m.Name} (৳${(Number(m.Quantity || 1) * Number(settingsForm.defaultUnitPrice || 2500)).toLocaleString('en-US')})`).join('\n') || 'সকলের পেমেন্ট সম্পন্ন হয়েছে!'}\nধন্যবাদ।`}
                      className="w-full p-3.5 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-xs"
                    />
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`আসসালামু আলাইকুম।\n${settingsForm.orgName} - ${MONTHS[month - 1]} মাসের বকেয়া তালিকা:\n${activeMembers.filter((m) => paymentMap[m.ID]?.Status !== 'Paid').map((m, i) => `${i + 1}. ${m.Name}`).join('\n')}`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-medium"
                    >
                      WhatsApp-এ নোটিশ পাঠান
                    </a>
                  </div>
                )}

                {activeTab === 'appearance' && (
                  <form onSubmit={handleSaveSettings} className="bg-white dark:bg-[#171A26] border rounded-2xl p-6 max-w-xl space-y-4">
                    <h3 className="font-semibold">Appearance Settings</h3>
                    <div><label className="text-xs">লোগো URL</label><input type="text" value={settingsForm.logoUrl} onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })} placeholder="/logo.png" className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="text-xs">Primary Purple</label><input type="color" value={settingsForm.primaryColor} onChange={(e) => setSettingsForm({ ...settingsForm, primaryColor: e.target.value })} className="w-full h-10 rounded-xl" /></div>
                      <div><label className="text-xs">Royal Purple</label><input type="color" value={settingsForm.royalColor} onChange={(e) => setSettingsForm({ ...settingsForm, royalColor: e.target.value })} className="w-full h-10 rounded-xl" /></div>
                    </div>
                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">Save Appearance</button>
                  </form>
                )}

                {activeTab === 'settings' && (
                  <form onSubmit={handleSaveSettings} className="bg-white dark:bg-[#171A26] border rounded-2xl p-6 max-w-xl space-y-4">
                    <h3 className="font-semibold">General Settings</h3>
                    <div><label className="text-xs">প্রতিষ্ঠানের নাম</label><input type="text" value={settingsForm.orgName} onChange={(e) => setSettingsForm({ ...settingsForm, orgName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" /></div>
                    <div><label className="text-xs">স্লোগান</label><input type="text" value={settingsForm.orgSlogan} onChange={(e) => setSettingsForm({ ...settingsForm, orgSlogan: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" /></div>
                    <div><label className="text-xs">Unit Price (৳)</label><input type="number" value={settingsForm.defaultUnitPrice} onChange={(e) => setSettingsForm({ ...settingsForm, defaultUnitPrice: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" /></div>
                    <div>
                      <label className="text-xs">পাবলিক পেজের চলতি মাস</label>
                      <select value={settingsForm.activeMonth} onChange={(e) => setSettingsForm({ ...settingsForm, activeMonth: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm">
                        {MONTHS.map((m, i) => <option key={i + 1} value={String(i + 1)}>{m}</option>)}
                      </select>
                    </div>
                    <div><label className="text-xs">Footer Text</label><input type="text" value={settingsForm.footerText} onChange={(e) => setSettingsForm({ ...settingsForm, footerText: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" /></div>
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#804483] dark:text-[#D4A017]">ড্র টাইম কাউন্টার (Draw Countdown)</span>
                        {settingsForm.drawTargetDate && (
                          <button
                            type="button"
                            onClick={() => setSettingsForm({ ...settingsForm, drawTargetDate: '' })}
                            className="text-xs text-rose-600 hover:underline"
                          >
                            রিসেট করুন
                          </button>
                        )}
                      </div>
                      <div>
                        <label className="text-xs">কাউন্টার শিরোনাম</label>
                        <input type="text" value={settingsForm.drawTitle} onChange={(e) => setSettingsForm({ ...settingsForm, drawTitle: e.target.value })} placeholder="পরবর্তী ড্র শুরু হতে বাকি" className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                      </div>
                      <div>
                        <label className="text-xs">ড্র-এর তারিখ ও সময় (বাংলাদেশ সময়)</label>
                        <input type="datetime-local" value={settingsForm.drawTargetDate} onChange={(e) => setSettingsForm({ ...settingsForm, drawTargetDate: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
                      </div>
                    </div>
                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">Save Settings</button>
                  </form>
                )}

                {activeTab === 'transactions' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-5 overflow-x-auto">
                    <h3 className="font-semibold mb-4">Paid Transactions ({MONTHS[month - 1]})</h3>
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs uppercase text-slate-500 border-b">
                        <tr><th className="py-2 px-3">সদস্য</th><th className="py-2 px-3">পরিমাণ</th><th className="py-2 px-3">তারিখ</th></tr>
                      </thead>
                      <tbody className="divide-y">
                        {paidMembers.map((m) => (
                          <tr key={m.ID}>
                            <td className="py-2.5 px-3 font-medium">{m.Name}</td>
                            <td className="py-2.5 px-3">৳{Number(paymentMap[m.ID]?.Amount || 0).toLocaleString('en-US')}</td>
                            <td className="py-2.5 px-3 text-xs">{paymentMap[m.ID]?.PaidAt ? new Date(paymentMap[m.ID].PaidAt).toLocaleString('bn-BD') : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'reports' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-6 space-y-4">
                    <h3 className="font-semibold">Reports & Backup</h3>
                    <button onClick={handleExportBackup} className="px-5 py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium inline-flex items-center gap-2"><Download className="w-4 h-4" /> Export Full Report (JSON)</button>
                  </div>
                )}

                {activeTab === 'admins' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-5">
                    <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                      <div>
                        <h3 className="font-semibold">Admin Management</h3>
                        <p className="text-xs text-slate-500">অ্যাডমিন User ID ও Password পরিবর্তন করুন অথবা নতুন অ্যাডমিন যুক্ত করুন।</p>
                      </div>
                      <button
                        onClick={() => setAdminModal({ id: '', username: '', fullName: '', role: 'Admin', status: 'Active', password: '' })}
                        className="px-4 py-2 rounded-xl bg-[#804483] text-white text-xs font-medium inline-flex items-center gap-1"
                      >
                        <Plus className="w-4 h-4" /> নতুন অ্যাডমিন
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase text-slate-500 border-b">
                          <tr>
                            <th className="py-2 px-3">User ID</th>
                            <th className="py-2 px-3">নাম</th>
                            <th className="py-2 px-3">Role</th>
                            <th className="py-2 px-3">Status</th>
                            <th className="py-2 px-3">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {(adminData.admins || []).map((a) => (
                            <tr key={a.ID}>
                              <td className="py-2.5 px-3 font-medium">{a.Username}</td>
                              <td className="py-2.5 px-3">{a.FullName}</td>
                              <td className="py-2.5 px-3 text-xs">{a.Role}</td>
                              <td className="py-2.5 px-3 text-xs">{a.Status}</td>
                              <td className="py-2.5 px-3">
                                <button
                                  onClick={() => setAdminModal({ id: a.ID, username: a.Username, fullName: a.FullName, role: a.Role, status: a.Status, password: '' })}
                                  className="px-3 py-1 rounded-lg border text-xs hover:border-[#804483]"
                                >
                                  Edit / Password
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'logs' && (
                  <div className="bg-white dark:bg-[#171A26] border rounded-2xl p-5 overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="uppercase text-slate-500 border-b"><tr><th className="py-2 px-3">Time</th><th className="py-2 px-3">Admin</th><th className="py-2 px-3">Action</th><th className="py-2 px-3">Updated</th></tr></thead>
                      <tbody className="divide-y">{(adminData.logs || []).map((l) => <tr key={l.ID}><td className="py-2 px-3">{l.Timestamp ? new Date(l.Timestamp).toLocaleString('bn-BD') : ''}</td><td className="py-2 px-3">{l.AdminUser}</td><td className="py-2 px-3">{l.ActionType}</td><td className="py-2 px-3">{l.UpdatedValue}</td></tr>)}</tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>

      {/* Modals */}
      {memberModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#171A26] rounded-2xl p-6">
            <div className="flex justify-between mb-4"><h3 className="font-semibold">Member</h3><button onClick={() => setMemberModal(null)}><X className="w-4 h-4" /></button></div>
            <form onSubmit={handleSaveMember} className="space-y-3">
              <input type="text" required placeholder="Name" value={memberModal.name} onChange={(e) => setMemberModal({ ...memberModal, name: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              <input type="number" min="1" required placeholder="Quantity" value={memberModal.quantity} onChange={(e) => setMemberModal({ ...memberModal, quantity: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">Save</button>
            </form>
          </div>
        </div>
      )}

      {paymentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#171A26] rounded-2xl p-6">
            <div className="flex justify-between mb-4"><h3 className="font-semibold">{paymentModal.memberName}</h3><button onClick={() => setPaymentModal(null)}><X className="w-4 h-4" /></button></div>
            <form onSubmit={handleSavePayment} className="space-y-3">
              <input type="number" min="1" value={paymentModal.quantity} onChange={(e) => setPaymentModal({ ...paymentModal, quantity: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              <input type="number" min="0" value={paymentModal.unitPrice} onChange={(e) => setPaymentModal({ ...paymentModal, unitPrice: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              <select value={paymentModal.status} onChange={(e) => setPaymentModal({ ...paymentModal, status: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm"><option value="Paid">Paid</option><option value="Due">Due</option></select>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">Save</button>
            </form>
          </div>
        </div>
      )}

      {adminModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#171A26] rounded-2xl p-6">
            <div className="flex justify-between mb-4">
              <h3 className="font-semibold">{adminModal.id ? 'অ্যাডমিন তথ্য ও পাসওয়ার্ড পরিবর্তন' : 'নতুন অ্যাডমিন যুক্ত করুন'}</h3>
              <button onClick={() => setAdminModal(null)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveAdmin} className="space-y-3">
              <div>
                <label className="block text-xs mb-1">User ID (Username) *</label>
                <input type="text" required placeholder="যেমন: admin বা manager" value={adminModal.username} onChange={(e) => setAdminModal({ ...adminModal, username: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              </div>
              <div>
                <label className="block text-xs mb-1">পূর্ণ নাম *</label>
                <input type="text" required placeholder="পূর্ণ নাম" value={adminModal.fullName} onChange={(e) => setAdminModal({ ...adminModal, fullName: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1">Role</label>
                  <select value={adminModal.role} onChange={(e) => setAdminModal({ ...adminModal, role: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm">
                    <option value="Super Admin">Super Admin</option>
                    <option value="Admin">Admin</option>
                    <option value="Moderator">Moderator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs mb-1">Status</label>
                  <select value={adminModal.status} onChange={(e) => setAdminModal({ ...adminModal, status: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm">
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs mb-1">
                  {adminModal.id ? 'নতুন Password (পরিবর্তন না করলে ফাঁকা রাখুন)' : 'Password (কমপক্ষে ৬ অক্ষর) *'}
                </label>
                <input type="password" required={!adminModal.id} minLength={6} placeholder="••••••••" value={adminModal.password} onChange={(e) => setAdminModal({ ...adminModal, password: e.target.value })} className="w-full px-3.5 py-2 rounded-xl border bg-slate-50 dark:bg-[#1E2233] text-sm" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#804483] text-white text-sm font-medium">সংরক্ষণ করুন</button>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">সদস্য মুছে ফেলবেন?</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
              আপনি কি নিশ্চিতভাবে <strong>"{deleteConfirm.Name}"</strong> ({deleteConfirm.ID})-কে তালিকা থেকে স্থায়ীভাবে মুছে ফেলতে চান?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-[#1E2233]"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={confirmDeleteMember}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
