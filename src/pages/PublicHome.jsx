import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Wallet, Trophy, Search, User, Calendar, Check, Crown, Moon, Sun, LogIn, Clock, Sparkles, CheckCircle2,
  Users, Package, ChevronLeft, ChevronRight, ChevronsUp, ChevronsDown, Medal, Award, Star
} from 'lucide-react';

const RANK_THEMES = [
  {
    Icon: Crown,
    badgeBg: 'linear-gradient(135deg, #D4A017, #F9DC7A)',
    badgeText: '#2A1434',
    cardBg: 'linear-gradient(145deg, #2A1434 0%, #6A2B72 58%, #8F6815 100%)',
    borderColor: '#F7D774',
    iconColor: '#F7D774',
    glow: '0 0 28px rgba(247, 215, 116, 0.38)',
  },
  {
    Icon: Trophy,
    badgeBg: 'linear-gradient(135deg, #CBD5E1, #F8FAFC)',
    badgeText: '#1E1B2E',
    cardBg: 'linear-gradient(145deg, #261638 0%, #4E2A6E 62%, #475569 100%)',
    borderColor: '#E2E8F0',
    iconColor: '#E2E8F0',
    glow: '0 0 24px rgba(226, 232, 240, 0.25)',
  },
  {
    Icon: Medal,
    badgeBg: 'linear-gradient(135deg, #B1B72E, #DCE35B)',
    badgeText: '#232807',
    cardBg: 'linear-gradient(145deg, #2A1434 0%, #582863 60%, #5E6312 100%)',
    borderColor: '#C9D045',
    iconColor: '#DCE35B',
    glow: '0 0 24px rgba(177, 183, 46, 0.28)',
  },
  {
    Icon: Award,
    badgeBg: 'linear-gradient(135deg, #F59E0B, #FDE68A)',
    badgeText: '#2E1A05',
    cardBg: 'linear-gradient(145deg, #30173B 0%, #703578 58%, #854D0E 100%)',
    borderColor: '#FBBF24',
    iconColor: '#FCD34D',
    glow: '0 0 24px rgba(251, 191, 36, 0.28)',
  },
];

function getRankTheme(idx) {
  return RANK_THEMES[idx % RANK_THEMES.length];
}

const MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBnDigits(val) {
  return String(val ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function formatBnCurrency(amount) {
  return '৳' + toBnDigits(Number(amount || 0).toLocaleString('en-US'));
}

export default function PublicHome({
  data,
  loading,
  darkMode,
  onToggleTheme,
  onRefresh,
}) {
  const [activeTab, setActiveTab] = useState('payment');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const settings = data?.settings || {};
  const orgName = settings.orgName || 'উত্তরণ বছর ব্যাপি সঞ্চয়ের লটারি-২০২৭';
  const orgSlogan = settings.orgSlogan || 'সুসময়ে সঞ্চয় করলে, দুঃসময়ে সহায়তা মেলে';
  const logoUrl = settings.logoUrl || '/logo.png';
  const footerText = settings.footerText || '© উত্তরণ';
  const prefersReducedMotion = useReducedMotion();
  const activeMonth = Number(data?.month || settings.activeMonth || 1);
  const monthLabel = MONTHS[activeMonth - 1] || MONTHS[0];
  const distSettings = data?.distributionSettings || {};
  const drawTitle = distSettings.drawTitle || settings.drawTitle || 'পরবর্তী ড্র শুরু হতে বাকি';
  const scheduleDate = distSettings.scheduleDate || '';
  const scheduleTime = distSettings.scheduleTime || '20:00';
  const drawTargetDate = scheduleDate ? `${scheduleDate}T${scheduleTime}` : (settings.drawTargetDate || '');
  const enableAnimations = !prefersReducedMotion && !distSettings.reducedMotionMode && distSettings.enableAnimations !== false;
  const drawEnabled = distSettings.drawEnabled !== false;
  const drawMenuEnabled = distSettings.drawMenuEnabled !== false;
  const scrollSpeed = Number(distSettings.scrollSpeed || 30);

  useEffect(() => {
    if (!drawMenuEnabled && activeTab === 'draw') {
      setActiveTab('payment');
    }
  }, [drawMenuEnabled, activeTab]);
  const announcementDuration = Number(distSettings.announcementDuration || 5);
  const publicationInterval = Number(distSettings.publicationInterval || 3);
  const scheduledCount = Number(distSettings.scheduledCount || 4);

  const [spotIdx, setSpotIdx] = useState(0);
  const [revealSecLeft, setRevealSecLeft] = useState(announcementDuration);
  const [isShuffling, setIsShuffling] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [shuffleIdx, setShuffleIdx] = useState(0);
  const revealedBatchIdRef = React.useRef('');
  const wasTickingRef = React.useRef(false);
  const forceShuffleRef = React.useRef(false);
  const drawCompletedMessage =
    distSettings.drawCompletedMessage ||
    'বিজয়ীদের তালিকা Winner পেজে দেখুন — পরবর্তী মাসের নতুন ড্র শীঘ্রই শুরু হবে।';

  const drawTokens = useMemo(() => {
    if (Array.isArray(data?.drawTokens) && data.drawTokens.length > 0) return data.drawTokens;
    return (data?.drawMembers || data?.payments || []).map((m) => m.name);
  }, [data?.drawTokens, data?.drawMembers, data?.payments]);

  const drawMembers = useMemo(() => {
    if (Array.isArray(data?.drawMembers) && data.drawMembers.length > 0) return data.drawMembers;
    return (data?.payments || []).map((p) => ({ name: p.name }));
  }, [data?.drawMembers, data?.payments]);

  const totalQty = Number(distSettings.totalQty || drawMembers.length);

  const { leftDrawMembers, rightDrawMembers } = useMemo(() => {
    const mid = Math.ceil(drawMembers.length / 2);
    return {
      leftDrawMembers: drawMembers.slice(0, mid),
      rightDrawMembers: drawMembers.slice(mid),
    };
  }, [drawMembers]);

  const distributionHistory = useMemo(() => data?.distributionHistory || [], [data?.distributionHistory]);
  const latestPublishedBatch = useMemo(() => {
    const current = distributionHistory.find(
      (b) => Number(b.month) === activeMonth && Number(b.year) === Number(data?.year || 2027)
    );
    return current || distributionHistory[0] || null;
  }, [distributionHistory, activeMonth, data?.year]);

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!drawTargetDate) return undefined;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [drawTargetDate]);

  const countdown = useMemo(() => {
    if (!drawTargetDate) return null;
    const raw = String(drawTargetDate).trim();
    const hasTz = /[zZ]|[+-]\d{2}:\d{2}$/.test(raw);
    const targetMs = Date.parse(hasTz ? raw : `${raw}:00+06:00`);
    if (Number.isNaN(targetMs)) return null;
    const diff = targetMs - nowMs;
    if (diff <= 0) return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return { expired: false, days, hours, minutes, seconds };
  }, [drawTargetDate, nowMs]);

  const autoDrawTriggeredRef = React.useRef(false);
  useEffect(() => {
    if (countdown && !countdown.expired) {
      wasTickingRef.current = true;
      autoDrawTriggeredRef.current = false;
    } else if (countdown?.expired) {
      if (wasTickingRef.current) {
        forceShuffleRef.current = true;
        wasTickingRef.current = false;
      }
      if (drawEnabled && !latestPublishedBatch && onRefresh && !autoDrawTriggeredRef.current) {
        autoDrawTriggeredRef.current = true;
        onRefresh();
      }
    }
  }, [countdown?.expired, countdown, drawEnabled, latestPublishedBatch, onRefresh]);

  const publishedResults = latestPublishedBatch?.results || [];
  useEffect(() => {
    if (activeTab !== 'draw' || publishedResults.length === 0) return undefined;

    const batchId = latestPublishedBatch?.id || '';
    const publishedAgeSec = latestPublishedBatch?.publishedAt
      ? (Date.now() - Date.parse(latestPublishedBatch.publishedAt)) / 1000
      : 9999;
    const totalRevealWindow = (announcementDuration + Math.max(2, publicationInterval)) * publishedResults.length;
    const shouldRunLiveSequence =
      enableAnimations &&
      batchId &&
      (forceShuffleRef.current ||
        (revealedBatchIdRef.current !== batchId &&
          publishedAgeSec >= 0 &&
          publishedAgeSec <= Math.max(totalRevealWindow, 45)));
    forceShuffleRef.current = false;

    if (!shouldRunLiveSequence) {
      setIsShuffling(false);
      setIsRevealing(false);
      setRevealSecLeft(0);
      return undefined;
    }

    // Step-by-step automatic live shuffle & reveal for each confirmed winner
    revealedBatchIdRef.current = batchId;
    setIsRevealing(true);
    let cancelled = false;
    let slot = 0;
    let spinTimer = null;
    let countTimer = null;
    let stepTimeout = null;

    function runSlot(idx) {
      if (cancelled) return;
      if (idx >= publishedResults.length) {
        setIsShuffling(false);
        setIsRevealing(false);
        setSpotIdx(0);
        return;
      }
      setSpotIdx(idx);
      setIsShuffling(true);
      let secs = announcementDuration;
      setRevealSecLeft(secs);

      spinTimer = setInterval(() => {
        setShuffleIdx((prev) => (prev + 1) % Math.max(1, drawTokens.length));
      }, 95);

      countTimer = setInterval(() => {
        secs -= 1;
        setRevealSecLeft(Math.max(0, secs));
      }, 1000);

      stepTimeout = setTimeout(() => {
        clearInterval(spinTimer);
        clearInterval(countTimer);
        if (cancelled) return;
        setIsShuffling(false);
        setRevealSecLeft(0);
        stepTimeout = setTimeout(() => {
          runSlot(idx + 1);
        }, Math.max(2, publicationInterval) * 1000);
      }, announcementDuration * 1000);
    }

    runSlot(slot);
    return () => {
      cancelled = true;
      clearInterval(spinTimer);
      clearInterval(countTimer);
      clearTimeout(stepTimeout);
    };
  }, [activeTab, latestPublishedBatch?.id, latestPublishedBatch?.publishedAt, publishedResults.length, announcementDuration, publicationInterval, enableAnimations, drawTokens.length]);

  const allPayments = data?.payments || [];
  const paidCount = allPayments.filter((p) => p.status === 'Paid').length;
  const dueCount = allPayments.filter((p) => p.status !== 'Paid').length;
  const totalCount = allPayments.length;
  const pct = totalCount > 0 ? Math.round((paidCount / totalCount) * 100) : 0;

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allPayments
      .filter((p) => {
        const matchStatus = statusFilter === 'All' || p.status === statusFilter;
        const matchName = !q || (p.name || '').toLowerCase().includes(q);
        return matchStatus && matchName;
      })
      .sort((a, b) => (a.status === b.status ? 0 : a.status === 'Paid' ? -1 : 1));
  }, [allPayments, search, statusFilter]);

  // Group winners by month (latest month first)
  const winnerGroups = useMemo(() => {
    const source = (data?.allWinners && data.allWinners.length > 0)
      ? data.allWinners
      : (data?.winners || []).map((w) => ({ ...w, Month: activeMonth }));

    const groupsMap = new Map();
    source.forEach((w) => {
      const mNum = Number(w.Month || activeMonth);
      if (!groupsMap.has(mNum)) groupsMap.set(mNum, []);
      groupsMap.get(mNum).push(w);
    });

    return Array.from(groupsMap.entries())
      .sort((a, b) => b[0] - a[0])
      .map(([mNum, items]) => ({
        monthNum: mNum,
        monthName: MONTHS[mNum - 1] || monthLabel,
        items,
      }));
  }, [data?.allWinners, data?.winners, activeMonth, monthLabel]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FC] dark:bg-[#0F111A]">
      {/* Full-width Royal Purple Gradient Header */}
      <header
        className="w-full text-white shadow-lg"
        style={{ background: 'linear-gradient(135deg, var(--color-royal, #35203F) 0%, var(--color-primary, #804483) 100%)' }}
      >
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-5 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white p-1.5 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
                <img src={logoUrl} alt={orgName} width="56" height="56" className="w-full h-full object-contain" />
              </div>
              <div>
                <h1 className="text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight">{orgName}</h1>
                <p className="text-xs sm:text-sm text-white/85 mt-0.5">{orgSlogan}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 self-start sm:self-auto">
              <div className="flex items-center gap-2 bg-white/15 border border-white/25 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold">
                <Calendar className="w-4 h-4 text-[#D4A017]" />
                <span>চলতি মাস: {monthLabel}</span>
              </div>

              <Link
                to="/admin/login"
                title="Admin Login"
                aria-label="Admin Login"
                className="px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
              <button
                onClick={onToggleTheme}
                title="থিম পরিবর্তন"
                aria-label="থিম পরিবর্তন"
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition"
              >
                {darkMode ? <Sun className="w-4 h-4 text-[#D4A017]" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-center">
            <div className="inline-flex items-center gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-black/20 backdrop-blur-sm border border-white/15">
              <button
                onClick={() => setActiveTab('payment')}
                className={`relative px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition-colors ${
                  activeTab === 'payment' ? 'text-[#35203F]' : 'text-white/90 hover:text-white'
                }`}
              >
                {activeTab === 'payment' && (
                  <motion.span
                    layoutId="activeHeaderTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-md"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
                  <Wallet className="w-4 h-4" /> Payment
                </span>
              </button>
              {drawMenuEnabled && (
                <button
                  onClick={() => setActiveTab('draw')}
                  className={`relative px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition-colors ${
                    activeTab === 'draw' ? 'text-[#35203F]' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {activeTab === 'draw' && (
                    <motion.span
                      layoutId="activeHeaderTab"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-md"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
                    <Sparkles className="w-4 h-4" /> Draw
                  </span>
                </button>
              )}
              <button
                onClick={() => setActiveTab('winner')}
                className={`relative px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 sm:gap-2 transition-colors ${
                  activeTab === 'winner' ? 'text-[#35203F]' : 'text-white/90 hover:text-white'
                }`}
              >
                {activeTab === 'winner' && (
                  <motion.span
                    layoutId="activeHeaderTab"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-md"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5 sm:gap-2">
                  <Trophy className="w-4 h-4" /> Winner
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Width Responsive Content */}
      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex-1">
        {/* PAYMENT TAB */}
        {activeTab === 'payment' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Collection Overview */}
            <aside className="lg:col-span-4 xl:col-span-3 bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm lg:sticky lg:top-6">
              <div className="h-1.5 w-full" style={{ background: 'linear-gradient(90deg, var(--color-primary, #804483), var(--color-secondary, #B1B72E), var(--color-accent, #D4A017))' }} />
              <div className="p-5 sm:p-6">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  সংগ্রহের সারসংক্ষেপ ({monthLabel})
                </h2>
              <div className="flex sm:flex-row lg:flex-col items-center gap-6">
                <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                  <svg className="w-28 h-28 -rotate-90">
                    <circle cx="56" cy="56" r={radius} stroke="currentColor" strokeWidth="9" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                    <circle
                      cx="56" cy="56" r={radius}
                      stroke="var(--color-primary, #804483)" strokeWidth="9" fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <div className="text-lg font-bold text-slate-900 dark:text-white">{toBnDigits(pct)}%</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">সংগৃহীত</div>
                  </div>
                </div>

                <div className="w-full space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#1E2233] text-sm border border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'var(--color-secondary, #B1B72E)' }} /> Paid সদস্য
                    </span>
                    <span className="font-bold">{toBnDigits(paidCount)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-[#1E2233] text-sm border border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> Due সদস্য
                    </span>
                    <span className="font-bold">{toBnDigits(dueCount)}</span>
                  </div>
                </div>
              </div>
              </div>
            </aside>

            {/* Payment Records */}
            <section className="lg:col-span-8 xl:col-span-9 bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm min-h-[540px]">
              <div
                className="h-1.5 w-full"
                style={{ background: 'linear-gradient(90deg, var(--color-primary, #804483), var(--color-accent, #D4A017), var(--color-secondary, #B1B72E))' }}
              />
              <div className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <h2 className="text-base sm:text-lg font-semibold">
                  মাসিক পেমেন্ট তালিকা — {monthLabel}
                </h2>

                <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#1E2233] p-1 rounded-xl self-start sm:self-auto">
                  <button
                    onClick={() => setStatusFilter('All')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      statusFilter === 'All' ? 'bg-white dark:bg-[#171A26] shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
                    }`}
                  >
                    সকল ({toBnDigits(totalCount)})
                  </button>
                  <button
                    onClick={() => setStatusFilter('Paid')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      statusFilter === 'Paid' ? 'bg-white dark:bg-[#171A26] shadow-sm text-emerald-600' : 'text-emerald-600/80'
                    }`}
                  >
                    Paid ({toBnDigits(paidCount)})
                  </button>
                  <button
                    onClick={() => setStatusFilter('Due')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      statusFilter === 'Due' ? 'bg-white dark:bg-[#171A26] shadow-sm text-red-500' : 'text-red-500/80'
                    }`}
                  >
                    Due ({toBnDigits(dueCount)})
                  </button>
                </div>
              </div>

              <div className="relative mb-5">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="সদস্যের নাম খুঁজুন..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#1E2233] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => <div key={i} className="h-[74px] rounded-xl skeleton" />)}
                </div>
              ) : filteredPayments.length === 0 ? (
                <div className="text-center py-12 text-sm text-slate-500">কোনো সদস্য পাওয়া যায়নি।</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {filteredPayments.map((p, idx) => (
                    <motion.div
                      key={`${p.name}-${idx}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(idx * 0.015, 0.25) }}
                      whileHover={{ y: -2 }}
                      className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-white to-slate-50/80 dark:from-[#1E2233]/90 dark:to-[#171A26] hover:shadow-md flex items-center justify-between gap-3 transition-all duration-200 border-l-4"
                      style={{
                        borderLeftColor: p.status === 'Paid' ? 'var(--color-secondary, #B1B72E)' : '#E53935',
                      }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--color-primary, #804483) 14%, transparent)',
                            color: 'var(--color-primary, #804483)',
                          }}
                        >
                          <User className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-base sm:text-lg truncate text-slate-900 dark:text-white">{p.name}</div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        {p.status === 'Paid' ? (
                          <div
                            className="text-xs font-semibold inline-flex items-center gap-1 px-3 py-1 rounded-full"
                            style={{
                              backgroundColor: 'color-mix(in srgb, var(--color-secondary, #B1B72E) 22%, transparent)',
                              color: '#4A4E08',
                            }}
                          >
                            <Check className="w-3.5 h-3.5" /> Paid
                          </div>
                        ) : (
                          <div className="text-xs font-semibold text-red-600 bg-red-500/10 px-3 py-1 rounded-full inline-block">
                            Due
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
              </div>
            </section>
          </motion.div>
        )}

        {/* DRAW PAGE (3-COLUMN STAGE MATCHING REFERENCE MOCKUP) */}
        {activeTab === 'draw' && drawMenuEnabled && (
          <motion.div
            initial={enableAnimations ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl p-3 sm:p-5 lg:p-6 shadow-2xl border border-[#804483]/40"
            style={{
              background: 'radial-gradient(circle at 50% 30%, #6A2575 0%, #441752 55%, #2D0F38 100%)',
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
              {/* Left Member Column (25% width, Fixed Equal Height + Seamless Bottom-to-Top Scroll) */}
              <section className="lg:col-span-3 order-2 lg:order-1 min-w-0">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-white/25 bg-gradient-to-b from-[#EDE4F5] via-white to-[#EDE4F5] dark:from-[#1B1628] dark:via-[#171A26] dark:to-[#1B1628] h-[420px] sm:h-[460px] lg:h-[500px] flex flex-col">
                  <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#3D184D] to-[#6B2B7B] text-white flex items-center justify-center shrink-0 border-b border-white/15">
                    <span className="text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#F7D774]" />
                      <span>অংশগ্রহণকারী সদস্য</span>
                    </span>
                  </div>
                  <div className="relative flex-1 overflow-hidden px-2.5 py-2 draw-scroll-container" data-testid="draw-left-scroll">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-10 z-10 bg-gradient-to-b from-[#EDE4F5] dark:from-[#1B1628] to-transparent flex justify-center pt-1">
                      <ChevronsUp className="w-4 h-4 text-[#D4A017]" />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 z-10 bg-gradient-to-t from-[#EDE4F5] dark:from-[#1B1628] to-transparent flex justify-center items-end pb-1">
                      <ChevronsDown className="w-4 h-4 text-[#D4A017]" />
                    </div>
                    <div
                      className={enableAnimations && leftDrawMembers.length > 0 ? 'draw-scroll-track space-y-1.5' : 'space-y-1.5'}
                      style={enableAnimations && leftDrawMembers.length > 0 ? { animationDuration: `${scrollSpeed}s` } : undefined}
                    >
                      {(enableAnimations ? [...leftDrawMembers, ...leftDrawMembers] : leftDrawMembers).map((m, idx) => (
                        <div
                          key={`left-${m.id || m.name}-${idx}`}
                          className="px-3 py-2 rounded-xl border flex items-center gap-2.5 min-w-0 bg-white/95 dark:bg-[#1E2233] border-[#804483]/15 dark:border-slate-700/60"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#804483]/12 text-[#804483] dark:text-[#D4A017] flex items-center justify-center shrink-0">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* Center Countdown & Result Spotlight Box (50% width, Equal Height) */}
              <section className="lg:col-span-6 order-1 lg:order-2 min-w-0">
                {(() => {
                  const publishedList = publishedResults;
                  const publishedCount = publishedList.length;
                  const safeIdx = publishedCount > 0 ? spotIdx % publishedCount : 0;
                  const currentWinner = publishedCount > 0 ? publishedList[safeIdx] : null;
                  const prevWinner = publishedCount > 1 ? publishedList[(safeIdx - 1 + publishedCount) % publishedCount] : null;
                  const nextWinner = publishedCount > 1 ? publishedList[(safeIdx + 1) % publishedCount] : null;
                  const progressPct = announcementDuration > 0
                    ? Math.min(100, Math.max(8, Math.round(((announcementDuration - revealSecLeft) / announcementDuration) * 100)))
                    : 100;

                  return (
                    <div
                      className="rounded-2xl p-4 sm:p-5 text-white shadow-2xl border-2 border-[#D4A017] relative overflow-hidden h-auto lg:h-[500px] flex flex-col justify-between"
                      style={{
                        background: 'radial-gradient(circle at 50% 62%, #5D216E 0%, #371447 55%, #230B2E 100%)',
                      }}
                    >
                      {/* Top Golden Ribbon Heading */}
                      <div className="flex flex-col items-center">
                        <div className="relative inline-flex items-center justify-center px-7 py-1.5 rounded-full bg-gradient-to-r from-[#C88E12] via-[#F9DC7A] to-[#C88E12] text-[#2A1434] font-bold text-sm sm:text-base shadow-[0_4px_18px_rgba(212,160,23,0.45)] border border-[#FFF2B2]">
                          মাসিক ড্র ({monthLabel} {toBnDigits(data?.year || 2027)})
                        </div>
                      </div>

                      {/* Countdown Section with Firework Sparkle Accents */}
                      <div className="relative py-2 flex flex-col items-center justify-center gap-1.5">
                        <svg className="hidden sm:block absolute left-4 top-2 w-12 h-12 text-[#F7D774]/60 pointer-events-none" viewBox="0 0 48 48" fill="none">
                          <path d="M24 4v10M24 34v10M4 24h10M34 24h10M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        <svg className="hidden sm:block absolute right-4 top-2 w-12 h-12 text-[#F7D774]/60 pointer-events-none" viewBox="0 0 48 48" fill="none">
                          <path d="M24 4v10M24 34v10M4 24h10M34 24h10M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>

                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
                          <Calendar className="w-3.5 h-3.5 text-[#D4A017]" />
                          <span>{drawTitle}</span>
                        </span>

                        <div className="flex items-start justify-center gap-1.5 sm:gap-2.5">
                          {[
                            [countdown && !countdown.expired ? countdown.days : 0, 'দিন'],
                            [countdown && !countdown.expired ? countdown.hours : 0, 'ঘণ্টা'],
                            [countdown && !countdown.expired ? countdown.minutes : 0, 'মিনিট'],
                            [countdown && !countdown.expired ? countdown.seconds : 0, 'সেকেন্ড'],
                          ].map(([val, label], idx, arr) => (
                            <React.Fragment key={label}>
                              <div className="flex flex-col items-center gap-0.5">
                                <div className="w-11 h-11 sm:w-13 sm:h-12 rounded-xl bg-[#2E113B]/90 border border-white/20 shadow-inner flex items-center justify-center text-white text-lg sm:text-xl font-bold tracking-wider">
                                  {toBnDigits(String(val).padStart(2, '0'))}
                                </div>
                                <span className="text-[10px] font-medium text-white/80">{label}</span>
                              </div>
                              {idx < arr.length - 1 && (
                                <span className="text-white/60 font-bold text-lg leading-[2.75rem] select-none">:</span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>

                      {/* Center Golden Spotlight Result Stage */}
                      <div className="flex-1 flex flex-col items-center justify-center py-2 min-h-0">
                        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#F7D774] mb-3">
                          <Sparkles className="w-4 h-4" />
                          <span>
                            {!drawEnabled
                              ? 'ড্র কার্যক্রম বর্তমানে বন্ধ আছে'
                              : isShuffling
                              ? `🎲 ড্র চলছে... (${toBnDigits(safeIdx + 1)}/${toBnDigits(publishedCount)})`
                              : isRevealing
                              ? `✨ বিজয়ী ঘোষিত (${toBnDigits(safeIdx + 1)}/${toBnDigits(publishedCount)})`
                              : publishedCount > 0
                              ? `✅ ড্র সম্পন্ন হয়েছে (${toBnDigits(publishedCount)}/${toBnDigits(publishedCount)})`
                              : countdown?.expired
                              ? 'ফলাফল অনুমোদনের অপেক্ষায়...'
                              : 'নির্ধারিত সময়ের অপেক্ষায়...'}
                          </span>
                        </div>

                        {isShuffling && drawTokens.length > 0 ? (
                          <div className="w-full flex items-center justify-center gap-2 sm:gap-3">
                            <div className="hidden sm:flex items-center justify-center px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/45 text-sm font-medium truncate max-w-[120px]">
                              {drawTokens[(shuffleIdx - 1 + drawTokens.length) % drawTokens.length]}
                            </div>
                            <div className="px-6 sm:px-9 py-3.5 rounded-2xl bg-gradient-to-b from-[#4F1D64] to-[#2D0E3B] border-2 border-[#F7D774] shadow-[0_0_36px_rgba(247,215,116,0.7)] text-center min-w-[200px] sm:min-w-[250px]">
                              <div className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                                {drawTokens[shuffleIdx % drawTokens.length]}
                              </div>
                              <div className="text-[11px] text-[#F7D774] mt-0.5 font-medium">
                                র‍্যাফেল ড্র চলছে ({toBnDigits(safeIdx + 1)}ম বিজয়ী)
                              </div>
                            </div>
                            <div className="hidden sm:flex items-center justify-center px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/45 text-sm font-medium truncate max-w-[120px]">
                              {drawTokens[(shuffleIdx + 1) % drawTokens.length]}
                            </div>
                          </div>
                        ) : isRevealing && currentWinner ? (() => {
                          const rt = getRankTheme(safeIdx);
                          const RankIcon = rt.Icon;
                          return (
                          <div className="relative w-full flex items-center justify-center gap-2 sm:gap-3">
                            {enableAnimations && (
                              <div key={`confetti-${safeIdx}`} className="pointer-events-none absolute inset-0 overflow-hidden z-20">
                                {Array.from({ length: 24 }, (_, cIdx) => {
                                  const colors = ['#F7D774', '#D4A017', '#B1B72E', '#FFFFFF', '#C084FC'];
                                  const leftPct = 8 + ((cIdx * 37) % 84);
                                  const tx = ((cIdx % 2 === 0 ? 1 : -1) * (15 + ((cIdx * 13) % 55))) + 'px';
                                  const delay = ((cIdx % 6) * 0.07).toFixed(2) + 's';
                                  return (
                                    <span
                                      key={cIdx}
                                      className="confetti-piece"
                                      style={{
                                        left: `${leftPct}%`,
                                        backgroundColor: colors[cIdx % colors.length],
                                        animationDelay: delay,
                                        '--tx': tx,
                                      }}
                                    />
                                  );
                                })}
                              </div>
                            )}
                            {prevWinner && (
                              <div className="hidden sm:flex items-center justify-center px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/45 text-sm font-medium truncate max-w-[110px]">
                                {prevWinner.memberName}
                              </div>
                            )}

                            <motion.div
                              key={`spot-${currentWinner.memberName}-${safeIdx}`}
                              initial={enableAnimations ? { opacity: 0, scale: 0.94 } : false}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.35 }}
                              className="relative overflow-hidden px-6 sm:px-9 py-4 rounded-2xl border-2 text-center min-w-[210px] sm:min-w-[260px]"
                              style={{
                                background: rt.cardBg,
                                borderColor: rt.borderColor,
                                boxShadow: rt.glow,
                              }}
                            >
                              <RankIcon className="w-16 h-16 absolute -right-2 -bottom-2 opacity-15 pointer-events-none" style={{ color: rt.iconColor }} />
                              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold mb-1.5" style={{ background: rt.badgeBg, color: rt.badgeText }}>
                                <RankIcon className="w-3.5 h-3.5" />
                                <span>#{toBnDigits(safeIdx + 1)} বিজয়ী</span>
                              </div>
                              <div className="text-xl sm:text-2xl font-bold text-white tracking-wide">
                                {currentWinner.memberName}
                              </div>
                              <div className="text-[11px] mt-0.5 font-medium" style={{ color: rt.iconColor }}>
                                {currentWinner.note || `${toBnDigits(safeIdx + 1)}ম বিজয়ী`}
                                {currentWinner.prize ? ` • ${currentWinner.prize}` : ''}
                              </div>
                            </motion.div>

                            {nextWinner && (
                              <div className="hidden sm:flex items-center justify-center px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white/45 text-sm font-medium truncate max-w-[110px]">
                                {nextWinner.memberName}
                              </div>
                            )}
                          </div>
                          );
                        })() : publishedCount > 0 ? (
                          <div className="w-full max-w-md px-6 py-4 rounded-2xl bg-gradient-to-b from-[#4F1D64]/90 to-[#2D0E3B]/90 border-2 border-[#D4A017]/80 shadow-[0_0_26px_rgba(212,160,23,0.3)] text-center space-y-1.5">
                            <div className="text-base sm:text-lg font-bold text-[#F7D774]">
                              {monthLabel} মাসের ড্র সম্পন্ন হয়েছে!
                            </div>
                            <div className="text-xs sm:text-sm text-white/90 leading-relaxed">
                              {drawCompletedMessage}
                            </div>
                          </div>
                        ) : !drawEnabled ? (
                          <div className="w-full max-w-md px-5 py-4 rounded-2xl bg-gradient-to-b from-[#4F1D64]/90 to-[#2D0E3B]/90 border-2 border-[#D4A017]/80 shadow-[0_0_26px_rgba(212,160,23,0.3)] text-center space-y-1">
                            <div className="text-base sm:text-lg font-bold text-[#F7D774]">
                              ড্র কার্যক্রম বর্তমানে বন্ধ রয়েছে
                            </div>
                            <div className="text-[11px] text-white/80">
                              অ্যাডমিন প্যানেল থেকে ড্র পুনরায় চালু করলে এখানে সময়সূচি ও ফলাফল প্রদর্শিত হবে
                            </div>
                          </div>
                        ) : (
                          <div className="w-full max-w-md px-5 py-4 rounded-2xl bg-gradient-to-b from-[#4F1D64]/90 to-[#2D0E3B]/90 border-2 border-[#D4A017]/80 shadow-[0_0_26px_rgba(212,160,23,0.3)] text-center space-y-1">
                            <div className="text-base sm:text-lg font-bold text-white">
                              {countdown?.expired
                                ? 'নির্ধারিত সময় সম্পন্ন — ফলাফল অনুমোদনের অপেক্ষায়'
                                : 'নির্ধারিত সময়ে স্বয়ংক্রিয় ড্র শুরু হবে'}
                            </div>
                            <div className="text-[11px] text-white/75">
                              ড্র সম্পন্ন হওয়ার পর বিজয়ীদের তালিকা Winner পেজে প্রদর্শিত হবে
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Progress Bar Row */}
                      <div className="flex items-center gap-2.5 py-2 text-[11px] sm:text-xs">
                        <span className="inline-flex items-center gap-1 text-white/85 shrink-0">
                          <Clock className="w-3.5 h-3.5 text-[#D4A017]" />
                          <span>ড্র চলবে: {toBnDigits(announcementDuration)} সেকেন্ড</span>
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-black/40 overflow-hidden border border-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#804483] via-[#D4A017] to-[#F7D774] transition-all duration-500"
                            style={{ width: `${publishedCount > 0 ? progressPct : 25}%` }}
                          />
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#D4A017] to-[#F7D774] text-[#2A1434] font-bold shrink-0">
                          অবশিষ্ট: {toBnDigits(String(publishedCount > 0 ? revealSecLeft : announcementDuration).padStart(2, '0'))} সেকেন্ড
                        </span>
                      </div>

                      {/* Bottom 4 Compact Stat Cards */}
                      <div className="pt-2 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                        <div className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/12 flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#D4A017] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-white/70 truncate">মোট সদস্য</div>
                            <div className="text-xs font-bold text-white">{toBnDigits(drawMembers.length)} জন</div>
                          </div>
                        </div>
                        <div className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/12 flex items-center gap-2">
                          <Package className="w-4 h-4 text-[#D4A017] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-white/70 truncate">মোট QTY</div>
                            <div className="text-xs font-bold text-white">{toBnDigits(totalQty)}</div>
                          </div>
                        </div>
                        <div className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/12 flex items-center gap-2">
                          <Trophy className="w-4 h-4 text-[#D4A017] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-white/70 truncate">মোট ড্র সংখ্যা</div>
                            <div className="text-xs font-bold text-[#F7D774]">{toBnDigits(scheduledCount)} বার</div>
                          </div>
                        </div>
                        <div className="px-2.5 py-2 rounded-xl bg-black/30 border border-white/12 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#D4A017] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[10px] text-white/70 truncate">বর্তমান ড্র</div>
                            <div className="text-xs font-bold text-[#E5EB8A]">
                              {publishedCount > 0 ? `${toBnDigits(safeIdx + 1)}ম (মোট ${toBnDigits(publishedCount)})` : `০ (মোট ${toBnDigits(scheduledCount)})`}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </section>

              {/* Right Member Column (25% width, Fixed Equal Height + Seamless Bottom-to-Top Scroll) */}
              <section className="lg:col-span-3 order-3 min-w-0">
                <div className="rounded-2xl overflow-hidden shadow-lg border border-white/25 bg-gradient-to-b from-[#EDE4F5] via-white to-[#EDE4F5] dark:from-[#1B1628] dark:via-[#171A26] dark:to-[#1B1628] h-[420px] sm:h-[460px] lg:h-[500px] flex flex-col">
                  <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#3D184D] to-[#6B2B7B] text-white flex items-center justify-center shrink-0 border-b border-white/15">
                    <span className="text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#F7D774]" />
                      <span>অংশগ্রহণকারী সদস্য</span>
                    </span>
                  </div>
                  <div className="relative flex-1 overflow-hidden px-2.5 py-2 draw-scroll-container" data-testid="draw-right-scroll">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-10 z-10 bg-gradient-to-b from-[#EDE4F5] dark:from-[#1B1628] to-transparent flex justify-center pt-1">
                      <ChevronsUp className="w-4 h-4 text-[#D4A017]" />
                    </div>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 z-10 bg-gradient-to-t from-[#EDE4F5] dark:from-[#1B1628] to-transparent flex justify-center items-end pb-1">
                      <ChevronsDown className="w-4 h-4 text-[#D4A017]" />
                    </div>
                    <div
                      className={enableAnimations && rightDrawMembers.length > 0 ? 'draw-scroll-track space-y-1.5' : 'space-y-1.5'}
                      style={enableAnimations && rightDrawMembers.length > 0 ? { animationDuration: `${scrollSpeed}s` } : undefined}
                    >
                      {(enableAnimations ? [...rightDrawMembers, ...rightDrawMembers] : rightDrawMembers).map((m, idx) => (
                        <div
                          key={`right-${m.id || m.name}-${idx}`}
                          className="px-3 py-2 rounded-xl border flex items-center gap-2.5 min-w-0 bg-white/95 dark:bg-[#1E2233] border-[#804483]/15 dark:border-slate-700/60"
                        >
                          <div className="w-7 h-7 rounded-full bg-[#804483]/12 text-[#804483] dark:text-[#D4A017] flex items-center justify-center shrink-0">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-semibold text-sm text-slate-900 dark:text-white truncate">{m.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </motion.div>
        )}

        {/* DYNAMIC WINNER TAB WITH MONTH HEADERS */}
        {activeTab === 'winner' && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {winnerGroups.length === 0 ? (
              <div className="space-y-6">
                {/* Elegant Announcement Banner */}
                <div className="bg-white dark:bg-[#171A26] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
                  <div
                    className="h-1.5 w-full"
                    style={{ background: 'linear-gradient(90deg, var(--color-primary, #804483), var(--color-secondary, #B1B72E), var(--color-accent, #D4A017))' }}
                  />
                  <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <motion.div
                        animate={{ scale: [1, 1.06, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-[#D4A017] shadow-md shrink-0"
                        style={{ background: 'linear-gradient(135deg, var(--color-royal, #35203F), var(--color-primary, #804483))' }}
                      >
                        <Trophy className="w-7 h-7" />
                      </motion.div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                          {monthLabel} মাসের বিজয়ী তালিকা
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                          লটারি ড্র সম্পন্ন হলেই এখানে ৪ জন বিজয়ীর নাম স্বয়ংক্রিয়ভাবে প্রকাশিত হবে।
                        </p>
                      </div>
                    </div>
                    <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#D4A017]/15 text-[#9a720c] dark:text-[#D4A017] shrink-0">
                      ঘোষণার অপেক্ষায়
                    </span>
                  </div>
                </div>

                {/* Dynamic Unique Teaser Winner Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {Array.from({ length: Math.min(Math.max(scheduledCount, 1), 8) }, (_, idx) => {
                    const rt = getRankTheme(idx);
                    const RankIcon = rt.Icon;
                    return (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.06 }}
                        whileHover={{ y: -4, scale: 1.01 }}
                        className="rounded-2xl p-6 text-white border-2 relative overflow-hidden group"
                        style={{
                          background: rt.cardBg,
                          borderColor: rt.borderColor,
                          boxShadow: rt.glow,
                        }}
                      >
                        <RankIcon
                          className="w-20 h-20 absolute -right-3 -bottom-3 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-300 pointer-events-none"
                          style={{ color: rt.iconColor }}
                        />
                        <div className="flex items-center justify-between mb-5 relative z-10">
                          <span
                            className="px-3.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                            style={{ background: rt.badgeBg, color: rt.badgeText }}
                          >
                            <Star className="w-3 h-3" />
                            <span>#{toBnDigits(idx + 1)} বিজয়ী</span>
                          </span>
                          <motion.div
                            animate={enableAnimations ? { y: [0, -3, 0], rotate: [0, 4, -4, 0] } : undefined}
                            transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.25 }}
                            className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center"
                          >
                            <RankIcon className="w-5 h-5" style={{ color: rt.iconColor }} />
                          </motion.div>
                        </div>
                        <div className="text-base font-bold text-white relative z-10">অপেক্ষমাণ...</div>
                        <div className="text-xs text-white/75 mt-1 relative z-10">{monthLabel} ড্র</div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            ) : (
              winnerGroups.map((group) => (
                <section key={group.monthNum} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
                    <h2 className="text-lg sm:text-xl font-bold text-[#35203F] dark:text-white flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#804483]" />
                      {group.monthName}
                    </h2>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#D4A017]/15 text-[#9a720c] dark:text-[#D4A017]">
                      {toBnDigits(group.items.length)} জন বিজয়ী
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {group.items.map((w, idx) => {
                      const rt = getRankTheme(idx);
                      const RankIcon = rt.Icon;
                      return (
                        <motion.div
                          key={w.ID || idx}
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          whileHover={{ y: -5, scale: 1.01 }}
                          className="rounded-2xl p-6 text-white border-2 relative overflow-hidden group"
                          style={{
                            borderColor: rt.borderColor,
                            background: rt.cardBg,
                            boxShadow: rt.glow,
                          }}
                        >
                          <RankIcon
                            className="w-20 h-20 absolute -right-3 -bottom-3 opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-300 pointer-events-none"
                            style={{ color: rt.iconColor }}
                          />
                          <div className="flex items-center justify-between mb-4 relative z-10">
                            <span
                              className="px-3.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                              style={{ background: rt.badgeBg, color: rt.badgeText }}
                            >
                              <Star className="w-3 h-3" />
                              <span>#{toBnDigits(w.Position || idx + 1)} বিজয়ী</span>
                            </span>
                            <motion.div
                              animate={enableAnimations ? { y: [0, -3, 0], rotate: [0, 4, -4, 0] } : undefined}
                              transition={{ duration: 2.6, repeat: Infinity, delay: idx * 0.25 }}
                              className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center"
                            >
                              <RankIcon className="w-5 h-5" style={{ color: rt.iconColor }} />
                            </motion.div>
                          </div>
                          <div className="text-lg font-bold relative z-10">{w.memberName}</div>
                          <div className="text-xs text-white/80 mt-1 relative z-10">{toBnDigits(w.note || group.monthName)}</div>
                          {w.prize && (
                            <div className="mt-3 inline-block px-2.5 py-1 rounded-lg bg-white/15 text-xs font-semibold relative z-10" style={{ color: rt.iconColor }}>
                              {toBnDigits(w.prize)}
                            </div>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>
                </section>
              ))
            )}
          </motion.div>
        )}
      </main>

      {/* Clean Footer (No Admin Login link) */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#171A26] py-4 mt-8">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 text-center text-xs text-slate-500">
          <span>{footerText}</span>
        </div>
      </footer>
    </div>
  );
}
