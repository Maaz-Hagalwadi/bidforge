import { useTheme } from '@/context/ThemeContext';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { NotificationBell } from '@/components/NotificationBell';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { CLIENT_SIDEBAR, withActive } from '@/constants/sidebar';
import { useAuth } from '@/context/AuthContext';
import { dashboardApi } from '@/api/dashboard';
import { jobsApi } from '@/api/jobs';
import { contractsApi } from '@/api/contracts';
import { milestonesApi } from '@/api/milestones';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProfileDropdown } from '@/components/ui/ProfileDropdown';
import { MobileNavDrawer } from '@/components/MobileNavDrawer';
import type { RecommendedFreelancer } from '@/types/dashboard';
import type { JobResponse } from '@/types/job';
import type { ContractResponse } from '@/types/contract';
import type { MilestoneResponse } from '@/types/milestone';
import { AiChatBot } from '@/components/AiChatBot';
import { OnboardingWizard } from '@/components/OnboardingWizard';
import { ProPlanCard } from '@/components/ui/ProPlanCard';



// ── Helpers ───────────────────────────────────────────────────

function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

const money = (n: number) =>
  `$${n.toLocaleString(undefined, { maximumFractionDigits: n % 1 === 0 ? 0 : 2 })}`;

function timeAgo(iso?: string) {
  if (!iso) return '';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return mins <= 1 ? 'just now' : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString();
}

function formatBudget(j: JobResponse) {
  const suffix = j.budgetType === 'HOURLY' ? '/hr' : '';
  if (j.budgetMin && j.budgetMax && j.budgetMin !== j.budgetMax) return `${money(j.budgetMin)}–${money(j.budgetMax)}${suffix}`;
  return `${money(j.budgetMax || j.budgetMin || 0)}${suffix}`;
}

const STATUS_STYLE: Record<JobResponse['status'], { label: string; cls: string; dot: string }> = {
  DRAFT:     { label: 'Draft',       cls: 'bg-slate-500/10 text-slate-600 dark:text-slate-300', dot: 'bg-slate-400' },
  OPEN:      { label: 'Open',        cls: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',    dot: 'bg-secondary' },
  ASSIGNED:  { label: 'In progress', cls: 'bg-amber-500/10 text-amber-700 dark:text-amber-300', dot: 'bg-amber-500' },
  COMPLETED: { label: 'Completed',   cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500' },
  CANCELLED: { label: 'Archived',    cls: 'bg-slate-500/10 text-slate-500', dot: 'bg-slate-300' },
};

// ── Small building blocks ─────────────────────────────────────

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-slate-200/70 dark:bg-white/10 ${className}`} />;
}

function StatCard({ icon, label, value, sub, loading }: { icon: string; label: string; value: string; sub?: string; loading: boolean }) {
  return (
    <div className="tonal-card p-4 md:p-5 rounded-xl flex flex-col gap-3">
      <div className="w-9 h-9 rounded-lg bg-secondary/10 flex items-center justify-center">
        <span aria-hidden="true" className="material-symbols-outlined text-secondary text-[20px]">{icon}</span>
      </div>
      {loading ? (
        <div className="space-y-2"><Skeleton className="h-7 w-16" /><Skeleton className="h-3 w-24" /></div>
      ) : (
        <div>
          <p className="text-h2 font-bold text-on-surface leading-none">{value}</p>
          <p className="text-on-surface-variant text-label-md mt-1.5">{label}</p>
          {sub && <p className="text-xs text-on-surface-variant/80 mt-1">{sub}</p>}
        </div>
      )}
    </div>
  );
}

interface AttentionItem { key: string; icon: string; tone: string; title: string; detail: string; to: string; cta: string }

function AttentionList({ items, loading }: { items: AttentionItem[]; loading: boolean }) {
  return (
    <section className="tonal-card rounded-xl overflow-hidden" aria-labelledby="attention-title">
      <div className="px-5 md:px-6 py-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
        <div>
          <h2 id="attention-title" className="text-sm font-semibold text-on-surface">Needs your attention</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">Bids, submissions and payments waiting on you</p>
        </div>
        {!loading && items.length > 0 && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-secondary text-white">{items.length}</span>
        )}
      </div>

      {loading ? (
        <div className="p-5 space-y-4">
          {[0, 1, 2].map(i => (
            <div key={i} className="flex items-center gap-3"><Skeleton className="w-9 h-9 rounded-lg" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-3">
            <span aria-hidden="true" className="material-symbols-outlined text-emerald-600 text-[26px]">task_alt</span>
          </div>
          <p className="text-sm font-semibold text-on-surface">You're all caught up</p>
          <p className="text-xs text-on-surface-variant mt-1">New bids, submissions and payment requests will show up here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-white/10">
          {items.map(item => (
            <li key={item.key}>
              <Link to={item.to} className="flex items-center gap-3 px-5 md:px-6 py-3.5 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
                <span className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${item.tone}`}>
                  <span aria-hidden="true" className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-on-surface truncate">{item.title}</span>
                  <span className="block text-xs text-on-surface-variant truncate">{item.detail}</span>
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-secondary group-hover:underline flex-shrink-0">{item.cta}</span>
                <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-secondary flex-shrink-0">chevron_right</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ProjectRow({ job, contract }: { job: JobResponse; contract?: ContractResponse }) {
  const st = STATUS_STYLE[job.status];
  const to =
    job.status === 'OPEN' ? `/client/jobs/${job.id}/bids`
    : contract ? `/contracts/${contract.id}`
    : '/client/jobs';

  const meta: string[] = [];
  if (job.status === 'OPEN' || job.status === 'DRAFT') {
    meta.push(`Posted ${timeAgo(job.createdAt)}`);
    if (job.status === 'OPEN') meta.push(`${job.bidsCount ?? 0} ${(job.bidsCount ?? 0) === 1 ? 'bid' : 'bids'}`);
    meta.push(formatBudget(job));
  } else {
    const who = contract?.freelancerName ?? job.assignedFreelancerName;
    if (who) meta.push(`with ${who}`);
    if (contract?.amount) meta.push(money(contract.amount));
    if (job.status === 'ASSIGNED' && contract?.status === 'SUBMITTED') meta.push('Work submitted');
  }

  return (
    <li>
      <Link to={to} className="px-5 md:px-6 py-4 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="font-semibold text-sm text-on-surface truncate max-w-full group-hover:text-secondary transition-colors">{job.title}</h4>
            <span className={`px-2.5 py-0.5 text-label-sm rounded-full font-semibold ${st.cls}`}>{st.label}</span>
          </div>
          <p className="text-xs text-on-surface-variant truncate">{meta.join(' • ')}</p>
        </div>
        <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-secondary flex-shrink-0">chevron_right</span>
      </Link>
    </li>
  );
}

function ProjectInsights({ jobs, loading }: { jobs: JobResponse[]; loading: boolean }) {
  const live = jobs.filter(j => j.status !== 'CANCELLED');
  const statusItems = (['DRAFT', 'OPEN', 'ASSIGNED', 'COMPLETED'] as const).map(s => ({
    ...STATUS_STYLE[s], value: live.filter(j => j.status === s).length,
  }));
  const withBids = live.filter(j => (j.bidsCount ?? 0) > 0);
  const maxBids = Math.max(1, ...withBids.map(j => j.bidsCount ?? 0));
  const top = [...withBids].sort((a, b) => (b.bidsCount ?? 0) - (a.bidsCount ?? 0)).slice(0, 4);

  return (
    <section className="tonal-card rounded-xl overflow-hidden" aria-labelledby="insights-title">
      <div className="px-5 md:px-6 py-4 border-b border-slate-100 dark:border-white/10">
        <h2 id="insights-title" className="text-sm font-semibold text-on-surface">Project insights</h2>
        <p className="text-xs text-on-surface-variant mt-0.5">All your jobs, by status and bid interest</p>
      </div>
      <div className="p-5 md:p-6 space-y-6">
        <div className="grid grid-cols-4 gap-2">
          {statusItems.map(item => (
            <div key={item.label} className="rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/10 p-2.5 text-center">
              <div className={`w-2 h-2 rounded-full mx-auto mb-1.5 ${item.dot}`} />
              {loading ? <Skeleton className="h-5 w-6 mx-auto" /> : <p className="text-lg font-bold text-on-surface leading-tight">{item.value}</p>}
              <p className="text-[11px] font-semibold text-on-surface-variant truncate">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wide text-on-surface-variant">Most bids</p>
          {loading ? (
            [0, 1, 2].map(i => <div key={i} className="space-y-1.5"><Skeleton className="h-3 w-2/3" /><Skeleton className="h-2 w-full" /></div>)
          ) : top.length ? top.map(job => (
            <Link key={job.id} to={`/client/jobs/${job.id}/bids`} className="block space-y-1.5 group">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-on-surface truncate group-hover:text-secondary">{job.title}</p>
                <p className="text-xs font-bold text-secondary flex-shrink-0">{job.bidsCount}</p>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-secondary transition-all duration-500" style={{ width: `${Math.max(8, ((job.bidsCount ?? 0) / maxBids) * 100)}%` }} />
              </div>
            </Link>
          )) : (
            <p className="py-6 text-center text-on-surface-variant text-sm">Bid activity will appear once freelancers bid on your jobs.</p>
          )}
        </div>
      </div>
    </section>
  );
}

function TalentCard({ f }: { f: RecommendedFreelancer }) {
  const to = f.id != null ? `/profile/${f.id}` : '/client/freelancers';
  const hasRating = f.rating > 0;
  return (
    <Link to={to} className="tonal-card p-4 rounded-xl flex gap-4 items-center hover:border-secondary/40 transition-colors group">
      {f.profileImageUrl ? (
        <img src={f.profileImageUrl} alt="" className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center text-secondary font-bold flex-shrink-0 select-none">{getInitials(f.name)}</div>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-on-surface truncate group-hover:text-secondary">{f.name}</p>
        <p className="text-xs text-on-surface-variant truncate">{f.title}</p>
        {hasRating ? (
          <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 mt-0.5">
            <span aria-hidden="true" className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            {f.rating.toFixed(1)}{f.reviewsCount ? <span className="text-on-surface-variant"> ({f.reviewsCount} {f.reviewsCount === 1 ? 'review' : 'reviews'})</span> : null}
          </p>
        ) : (
          <p className="text-xs text-on-surface-variant mt-0.5">New on BidForge</p>
        )}
      </div>
      <span aria-hidden="true" className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-secondary">chevron_right</span>
    </Link>
  );
}

// ── ClientDashboard ───────────────────────────────────────────

export default function ClientDashboard() {
  const { user, logout, refreshUser } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const sidebarLinks = withActive(CLIENT_SIDEBAR, pathname);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [jobs, setJobs] = useState<JobResponse[]>([]);
  const [contracts, setContracts] = useState<ContractResponse[]>([]);
  const [milestones, setMilestones] = useState<MilestoneResponse[]>([]);
  const [freelancers, setFreelancers] = useState<RecommendedFreelancer[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const onboardingKey = user ? `onboarding_done_${user.id}` : null;
  const [showOnboarding, setShowOnboarding] = useState(() =>
    !!(user && !user.title && onboardingKey && !localStorage.getItem(onboardingKey))
  );
  const handleOnboardingComplete = () => {
    if (onboardingKey) localStorage.setItem(onboardingKey, '1');
    setShowOnboarding(false);
  };

  const profileRef = useRef<HTMLDivElement>(null);

  // Load everything from real endpoints; one failing source doesn't blank the page.
  const loadDashboard = useCallback(() => {
    setDataLoading(true);
    setLoadError(false);
    Promise.allSettled([
      jobsApi.getMyJobs(),
      contractsApi.getClientContracts(),
      milestonesApi.getClientMilestones(),
      dashboardApi.getClientDashboard(),
    ]).then(([j, c, m, d]) => {
      if (j.status === 'fulfilled') setJobs(j.value);
      if (c.status === 'fulfilled') setContracts(c.value);
      if (m.status === 'fulfilled') setMilestones(m.value);
      if (d.status === 'fulfilled') setFreelancers(d.value.recommendedFreelancers ?? []);
      setLoadError([j, c, m].some(r => r.status === 'rejected'));
      setDataLoading(false);
    });
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  // Close profile dropdown on outside click
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login', { replace: true }); };
  const initials = user ? getInitials(user.name) : '?';

  // ── Derived numbers (all from real records) ──
  const contractByJob = useMemo(() => new Map(contracts.map(c => [c.jobId, c])), [contracts]);
  const contractById = useMemo(() => new Map(contracts.map(c => [c.id, c])), [contracts]);

  const openJobs = jobs.filter(j => j.status === 'OPEN');
  const drafts = jobs.filter(j => j.status === 'DRAFT');
  const totalBids = jobs.reduce((n, j) => n + (j.bidsCount ?? 0), 0);
  const ongoing = contracts.filter(c => c.status === 'ACTIVE' || c.status === 'SUBMITTED' || c.status === 'REVISION_REQUESTED');
  const submittedContracts = contracts.filter(c => c.status === 'SUBMITTED');
  const toApprove = milestones.filter(m => m.status === 'SUBMITTED');
  const toFund = milestones.filter(m => !m.funded && (m.status === 'PENDING' || m.status === 'IN_PROGRESS'));
  const released = milestones.filter(m => m.status === 'APPROVED').reduce((n, m) => n + (m.amount ?? 0), 0);
  const inEscrow = milestones.filter(m => m.funded && m.status !== 'APPROVED').reduce((n, m) => n + (m.amount ?? 0), 0);

  const stats = [
    { icon: 'work', label: 'Open jobs', value: String(openJobs.length),
      sub: drafts.length ? `${drafts.length} ${drafts.length === 1 ? 'draft' : 'drafts'} not published` : undefined },
    { icon: 'gavel', label: 'Bids received', value: String(totalBids),
      sub: jobs.length ? `across ${jobs.length} ${jobs.length === 1 ? 'job' : 'jobs'}` : undefined },
    { icon: 'handshake', label: 'Ongoing contracts', value: String(ongoing.length),
      sub: submittedContracts.length ? `${submittedContracts.length} awaiting your review` : undefined },
    { icon: 'payments', label: 'Paid to freelancers', value: money(released),
      sub: inEscrow ? `${money(inEscrow)} held in escrow` : undefined },
  ];

  const attention: AttentionItem[] = [
    ...submittedContracts.map(c => ({
      key: `c-${c.id}`, icon: 'rate_review', tone: 'bg-blue-500/10 text-secondary',
      title: `Review submitted work: ${c.jobTitle}`, detail: `${c.freelancerName} submitted ${timeAgo(c.submittedAt)}`,
      to: `/contracts/${c.id}`, cta: 'Review',
    })),
    ...toApprove.map(m => ({
      key: `ma-${m.id}`, icon: 'fact_check', tone: 'bg-emerald-500/10 text-emerald-600',
      title: `Approve milestone: ${m.title}`, detail: `${m.jobTitle ?? contractById.get(m.contractId)?.jobTitle ?? 'Contract'} • ${money(m.amount)}`,
      to: `/contracts/${m.contractId}`, cta: 'Approve',
    })),
    ...toFund.map(m => ({
      key: `mf-${m.id}`, icon: 'account_balance_wallet', tone: 'bg-amber-500/10 text-amber-600',
      title: `Fund milestone: ${m.title}`, detail: `${m.jobTitle ?? contractById.get(m.contractId)?.jobTitle ?? 'Contract'} • ${money(m.amount)}`,
      to: `/contracts/${m.contractId}`, cta: 'Fund',
    })),
    ...openJobs.filter(j => (j.bidsCount ?? 0) > 0).map(j => ({
      key: `b-${j.id}`, icon: 'gavel', tone: 'bg-violet-500/10 text-violet-600',
      title: `${j.bidsCount} ${j.bidsCount === 1 ? 'bid' : 'bids'} on ${j.title}`, detail: `Posted ${timeAgo(j.createdAt)} • ${formatBudget(j)}`,
      to: `/client/jobs/${j.id}/bids`, cta: 'Review bids',
    })),
    ...drafts.map(j => ({
      key: `d-${j.id}`, icon: 'edit_note', tone: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
      title: `Finish your draft: ${j.title}`, detail: 'Publish it to start receiving bids',
      to: '/client/jobs', cta: 'Open',
    })),
  ];

  const recentJobs = [...jobs]
    .filter(j => j.status !== 'CANCELLED')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const navLeft = (
    <button onClick={() => setDrawerOpen(true)} className="p-1.5 text-slate-900 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors" aria-label="Open menu">
      <span className="material-symbols-outlined text-[22px]">menu</span>
    </button>
  );

  const navRight = (
    <div className="flex items-center gap-1">
      <NotificationBell />
      <div className="relative" ref={profileRef}>
        <button onClick={() => setProfileOpen(o => !o)} aria-expanded={profileOpen} aria-label="Profile menu"
          className="flex items-center gap-1 pl-1 pr-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} className="w-8 h-8 rounded-full object-cover border-2 border-slate-300 dark:border-white/20" alt={user.name} />
          ) : (
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-slate-900 dark:text-white text-sm font-bold select-none">{initials}</div>
          )}
          <span className="material-symbols-outlined text-slate-900 dark:text-white/60 text-base leading-none">expand_more</span>
        </button>
        {profileOpen && user && <ProfileDropdown user={user} onUpdated={refreshUser} onLogout={handleLogout} />}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant="app" authRight={navRight} navLeft={navLeft} />
      <MobileNavDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} links={sidebarLinks} onLogout={handleLogout} />

      <div className="flex flex-1 min-h-0">
        {/* ── Left sidebar (desktop only) ── */}
        <aside
          className={['hidden lg:flex flex-col sticky top-16 h-[calc(100vh-4rem)] border-r border-slate-200 dark:border-white/10 transition-[width] duration-300 ease-in-out overflow-hidden', sidebarOpen ? 'w-64' : 'w-16'].join(' ')}
          style={{ backgroundColor: theme === 'dark' ? '#0A192F' : '#ffffff' }}
        >
          <div className={`flex items-center h-14 border-b border-slate-200 dark:border-white/10 px-3 flex-shrink-0 ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
            {sidebarOpen && <span className="text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-white/60 select-none">Menu</span>}
            <button onClick={() => setSidebarOpen(o => !o)} title={sidebarOpen ? 'Collapse' : 'Expand'} className="p-1.5 text-slate-900 dark:text-white/60 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 rounded-lg transition-colors">
              <span className="material-symbols-outlined text-xl">{sidebarOpen ? 'menu_open' : 'menu'}</span>
            </button>
          </div>

          <nav className="flex-1 min-h-0 py-2 px-2 space-y-0.5 overflow-y-auto">
            {sidebarLinks.map(({ icon, label, active, path }) => (
              <button key={label} onClick={() => path && navigate(path)} title={!sidebarOpen ? label : undefined}
                className={['w-full flex items-center gap-3 rounded-lg py-2.5 transition-all duration-150', sidebarOpen ? 'px-3' : 'justify-center px-2', active ? 'bg-slate-100 dark:bg-white/20 text-slate-900 dark:text-white font-bold border-l-4 border-secondary' : 'text-slate-500 dark:text-white/60 hover:bg-slate-100 dark:hover:bg-white/20 hover:text-slate-900 dark:hover:text-white font-medium', !path ? 'opacity-50 cursor-default' : ''].join(' ')}>
                <span className="material-symbols-outlined text-[20px] flex-shrink-0">{icon}</span>
                {sidebarOpen && <span className="text-sm truncate">{label}</span>}
              </button>
            ))}
          </nav>

          <div className="mt-auto p-3 space-y-2 border-t border-slate-200 dark:border-white/10 flex-shrink-0">
            {sidebarOpen && <ProPlanCard />}
            <button onClick={handleLogout} title={!sidebarOpen ? 'Sign Out' : undefined}
              className={['w-full flex items-center gap-3 rounded-lg py-2.5 text-slate-900 dark:text-white/60 hover:bg-red-500/20 hover:text-red-400 transition-colors', sidebarOpen ? 'px-3' : 'justify-center px-2'].join(' ')}>
              <span className="material-symbols-outlined text-[20px] flex-shrink-0">logout</span>
              {sidebarOpen && <span className="text-sm font-medium">Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 overflow-y-auto min-w-0 flex flex-col bg-surface">
          <div className="flex-1 p-4 pb-8 lg:p-8 space-y-6 max-w-[1280px] w-full mx-auto">

            {/* Welcome */}
            <section className="flex flex-col md:flex-row md:items-end justify-between gap-3 pt-2 md:pt-0">
              <div>
                <h1 className="text-xl md:text-h2 font-bold text-on-surface">Welcome back, {user?.name.split(' ')[0] ?? 'there'} 👋</h1>
                <p className="text-xs md:text-sm text-on-surface-variant mt-0.5">Manage your projects and discover top talent for your next big idea.</p>
              </div>
              <button onClick={() => navigate('/client/post-job')}
                className="flex items-center justify-center gap-2 px-5 h-10 md:h-12 md:px-6 bg-secondary text-white text-sm font-semibold rounded-lg shadow-sm hover:brightness-110 active:scale-[0.98] transition-all flex-shrink-0 self-end md:self-auto">
                <span className="material-symbols-outlined text-[18px]">add</span>Post a New Job
              </button>
            </section>

            {loadError && (
              <div role="alert" className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 px-4 py-3">
                <span aria-hidden="true" className="material-symbols-outlined text-red-600 dark:text-red-400">error</span>
                <p className="flex-1 text-sm text-red-700 dark:text-red-300">Some of your dashboard data couldn't be loaded. The numbers below may be incomplete.</p>
                <button onClick={loadDashboard} className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-sm font-semibold text-red-700 dark:text-red-200 border border-red-300 dark:border-red-500/40 hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors">
                  Try again
                </button>
              </div>
            )}

            {/* Stats */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5" aria-label="Overview">
              {stats.map(s => <StatCard key={s.label} {...s} loading={dataLoading} />)}
            </section>

            {/* Needs attention + insights */}
            <section className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">
              <div className="xl:col-span-3">
                <AttentionList items={attention.slice(0, 8)} loading={dataLoading} />
              </div>
              <div className="xl:col-span-2">
                <ProjectInsights jobs={jobs} loading={dataLoading} />
              </div>
            </section>

            {/* Recent projects */}
            <section className="tonal-card rounded-xl overflow-hidden" aria-labelledby="recent-title">
              <div className="px-5 md:px-6 py-4 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                <h2 id="recent-title" className="text-sm font-semibold text-on-surface">Recent projects</h2>
                <Link to="/client/jobs" className="text-secondary font-semibold text-sm hover:underline">View all →</Link>
              </div>
              {dataLoading ? (
                <div className="p-5 space-y-5">
                  {[0, 1, 2].map(i => <div key={i} className="space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>)}
                </div>
              ) : recentJobs.length ? (
                <ul className="divide-y divide-slate-100 dark:divide-white/10">
                  {recentJobs.map(job => <ProjectRow key={job.id} job={job} contract={contractByJob.get(job.id)} />)}
                </ul>
              ) : (
                <div className="px-6 py-10 text-center">
                  <p className="text-sm font-semibold text-on-surface">No projects yet</p>
                  <p className="text-xs text-on-surface-variant mt-1 mb-4">Post your first job to start receiving bids.</p>
                  <button onClick={() => navigate('/client/post-job')} className="inline-flex items-center gap-1.5 px-4 h-9 bg-secondary text-white text-sm font-semibold rounded-lg hover:brightness-110 transition-all">
                    <span aria-hidden="true" className="material-symbols-outlined text-[18px]">add</span>Post a job
                  </button>
                </div>
              )}
            </section>

            {/* Top-rated freelancers */}
            {(dataLoading || freelancers.length > 0) && (
              <section aria-labelledby="talent-title" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 id="talent-title" className="text-sm font-semibold text-on-surface">Top-rated freelancers</h2>
                    <p className="text-xs text-on-surface-variant mt-0.5">Highest-rated freelancers on BidForge</p>
                  </div>
                  <Link to="/client/freelancers" className="text-secondary font-semibold text-sm hover:underline">Find freelancers →</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {dataLoading
                    ? [0, 1, 2, 3].map(i => (
                        <div key={i} className="tonal-card p-4 rounded-xl flex gap-4 items-center"><Skeleton className="w-12 h-12 rounded-lg" /><div className="flex-1 space-y-2"><Skeleton className="h-3.5 w-2/3" /><Skeleton className="h-3 w-1/2" /></div></div>
                      ))
                    : freelancers.map(f => <TalentCard key={f.id ?? f.name} f={f} />)}
                </div>
              </section>
            )}
          </div>

          <Footer />
        </main>
      </div>

      <AiChatBot />
      {showOnboarding && <OnboardingWizard role="CLIENT" onComplete={handleOnboardingComplete} />}
    </div>
  );
}
