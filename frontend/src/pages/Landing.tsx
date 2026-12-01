import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { JobResponse } from '@/types/job';
import { Icon, Reveal, useCountUp, useInView } from '@/components/landing/motion';
import { useLiveMarketplace, type LiveMarketplace } from '@/components/landing/useLiveMarketplace';
import { ProductPreview } from '@/components/landing/ProductPreview';
import { EscrowTimeline } from '@/components/landing/EscrowTimeline';
import { PublicHeader } from '@/components/landing/PublicHeader';
import { PublicFooter } from '@/components/landing/PublicFooter';
import { useForceLightMode } from '@/components/landing/useForceLightMode';
import { btnPrimary, btnSecondary } from '@/components/landing/styles';

/* ───────────────────────── Content ───────────────────────── */

const FEATURES = [
  { icon: 'post_add',      title: 'Smart Job Posting',   desc: 'Describe your project with AI assistance, set a fixed or hourly budget, and choose public or invite-only visibility.' },
  { icon: 'gavel',         title: 'Competitive Bidding', desc: 'Receive proposals with price and delivery time, compare them side-by-side, and accept the best fit.' },
  { icon: 'lock',          title: 'Milestone Escrow',    desc: 'Split work into milestones. Each one is funded up front and released only when you approve it.', accent: true },
  { icon: 'forum',         title: 'Real-time Chat',      desc: 'Every contract gets its own chat room with file sharing, typing indicators and read receipts.' },
  { icon: 'auto_awesome',  title: 'AI-Powered Tools',    desc: 'Generate job descriptions, draft proposals, get bid price suggestions and optimize your profile.' },
  { icon: 'support_agent', title: 'Dispute Resolution',  desc: 'If something goes wrong, open a dispute on the contract and an admin reviews it.' },
];

const HOW_IT_WORKS = {
  CLIENT: [
    { icon: 'post_add', title: 'Post a job',    desc: 'Describe your project, set your budget, and choose public or invite-only visibility.' },
    { icon: 'gavel',    title: 'Review bids',   desc: 'Compare proposals, pricing and delivery times, then accept the freelancer you want.' },
    { icon: 'verified', title: 'Get work done', desc: 'Fund milestones into escrow, review deliverables, and release payment when satisfied.' },
  ],
  FREELANCER: [
    { icon: 'person_edit', title: 'Build your profile', desc: 'Showcase your skills and portfolio — with AI suggestions to make your profile stand out.' },
    { icon: 'search',      title: 'Browse & bid',       desc: 'Filter open jobs by skill, budget and deadline, and send a focused proposal.' },
    { icon: 'payments',    title: 'Get paid',           desc: 'Work starts on funded milestones, so the money is already secured before you deliver.' },
  ],
};

const APP_FEATURES = [
  'Manage bids and proposals on the go',
  'Real-time notifications for messages and milestones',
  'Approve deliverables and release payments from anywhere',
];

const FAQS = [
  { q: 'How does milestone escrow work?', a: 'The client funds each milestone before work on it begins. The money is held until the client approves the submitted work, then it is released to the freelancer.' },
  { q: 'What does BidForge cost?',        a: 'Creating an account is free for both clients and freelancers, and there are no subscription fees. You only pay for the work you hire.' },
  { q: 'Can I hire someone specific?',    a: 'Yes. Post an invite-only job and invite the freelancers you want — only invited freelancers can see and bid on it.' },
  { q: 'What can the AI assistant do?',   a: 'It can draft job descriptions and proposals, suggest milestones and bid prices, recommend jobs, extract skills from a resume and suggest profile improvements.' },
  { q: 'What happens if there is a disagreement?', a: 'Either party can open a dispute on the contract. An admin reviews the case and resolves it.' },
  { q: 'Is there a mobile app?',          a: 'Mobile apps for Android and iOS are in development. Until then, BidForge works fully in your mobile browser.' },
];

/* ───────────────────────── Helpers ───────────────────────── */

const usd = (n: number) =>
  n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k` : `$${n.toLocaleString()}`;

function formatBudget(job: JobResponse) {
  const suffix = job.budgetType === 'HOURLY' ? '/hr' : '';
  if (job.budgetMin && job.budgetMax && job.budgetMin !== job.budgetMax) {
    return `${usd(job.budgetMin)}–${usd(job.budgetMax)}${suffix}`;
  }
  return `${usd(job.budgetMax || job.budgetMin || 0)}${suffix}`;
}

function timeAgo(iso: string) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return mins <= 1 ? 'just now' : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString();
}

function SectionHeading({ eyebrow, title, desc }: { eyebrow: string; title: string; desc: string }) {
  return (
    <Reveal className="text-center mb-10 sm:mb-14">
      <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-3">{eyebrow}</p>
      <h2 className="text-[28px] sm:text-[36px] leading-tight font-extrabold text-slate-900 tracking-tight mb-3 sm:mb-4">{title}</h2>
      <p className="text-[15px] sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">{desc}</p>
    </Reveal>
  );
}

/* ───────────────────────── Live stats (real numbers only) ───────────────────────── */

function LiveStat({ value, label, start }: { value: number; label: string; start: boolean }) {
  const n = useCountUp(value, start);
  return (
    <div>
      <p className="text-2xl sm:text-[28px] font-extrabold text-slate-900 tabular-nums leading-none">{n.toLocaleString()}</p>
      <p className="text-xs text-slate-500 mt-1.5">{label}</p>
    </div>
  );
}

function LiveStats({ market }: { market: LiveMarketplace }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.4);

  const stats = [
    { value: market.openJobs,         label: market.openJobs === 1 ? 'open job' : 'open jobs' },
    { value: market.postedThisWeek,   label: 'posted this week' },
    { value: market.categoriesHiring, label: market.categoriesHiring === 1 ? 'category hiring' : 'categories hiring' },
    { value: market.completedJobs,    label: market.completedJobs === 1 ? 'project completed' : 'projects completed' },
  ].filter(s => s.value > 0);

  return (
    <div ref={ref} className="lp-hero-in mt-10 pt-8 border-t border-slate-200/80" style={{ animationDelay: '450ms' }}>
      <p className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 uppercase tracking-widest mb-4">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        Live on BidForge right now
      </p>
      <div className="flex flex-wrap gap-x-10 gap-y-4">
        {stats.map(s => <LiveStat key={s.label} {...s} start={inView} />)}
      </div>
    </div>
  );
}

/* ───────────────────────── Live jobs panel ───────────────────────── */

function LiveJobsPanel({ market }: { market: LiveMarketplace }) {
  const { loading, latest: jobs, openJobs } = market;

  return (
    <div className="relative">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_20px_60px_rgba(15,23,42,0.10)] overflow-hidden">
        {/* Browser chrome */}
        <div aria-hidden="true" className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 bg-white rounded-md h-6 flex items-center gap-1.5 px-3 text-[11px] text-slate-500 border border-slate-200 mx-3">
            <Icon name="lock" className="text-[11px] text-slate-400" />
            bidforge.io/browse
          </div>
        </div>

        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Latest open jobs</span>
          </div>
          {jobs.length > 0 && <span className="text-xs text-slate-500">{openJobs.toLocaleString()} open</span>}
        </div>

        <div className="p-4 space-y-2.5 min-h-[252px]">
          {loading &&
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="p-4 rounded-xl border border-slate-100 animate-pulse">
                <div className="h-3.5 w-2/3 bg-slate-100 rounded mb-2.5" />
                <div className="h-3 w-1/3 bg-slate-100 rounded" />
              </div>
            ))}

          {!loading && jobs.map((job, i) => (
            <Link
              key={job.id}
              to={`/jobs/${job.id}`}
              className="lp-swap flex items-start justify-between gap-3 p-4 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 hover:translate-x-0.5 transition-all group"
              style={{ animationDelay: `${i * 90}ms` }}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 group-hover:text-secondary transition-colors truncate">{job.title}</p>
                <p className="text-xs text-slate-500 mt-1">{formatBudget(job)} · {timeAgo(job.createdAt)}</p>
              </div>
              {job.category && (
                <span className="text-[11px] font-semibold px-2 py-1 rounded-full flex-shrink-0 bg-secondary-fixed text-on-secondary-fixed-variant max-w-[110px] truncate">
                  {job.category}
                </span>
              )}
            </Link>
          ))}

          {!loading && jobs.length === 0 && (
            <div className="h-[220px] flex flex-col items-center justify-center text-center px-6">
              <div className="w-12 h-12 rounded-xl bg-secondary-fixed flex items-center justify-center mb-3">
                <Icon name="work" className="text-secondary text-[24px]" />
              </div>
              <p className="text-sm font-semibold text-slate-800">New jobs will appear here</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[240px]">Post the first project and start receiving bids from freelancers.</p>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between bg-slate-50/60">
          <span className="text-xs text-slate-500 flex items-center gap-1.5">
            <Icon name="lock" filled className="text-[14px] text-emerald-600" />
            Payments protected by escrow
          </span>
          <Link to="/browse" className="text-xs font-semibold text-secondary hover:underline">Browse all jobs →</Link>
        </div>
      </div>

      {/* Floating badges */}
      <div className="hidden sm:block absolute -top-3 -right-4">
        <div className="lp-float bg-secondary text-white rounded-xl px-3 py-2 shadow-lg flex items-center gap-1.5">
          <Icon name="verified" filled className="text-[15px]" />
          <span className="text-[11px] font-bold">Bid Accepted</span>
        </div>
      </div>

      <div className="hidden sm:block absolute -bottom-5 -left-6">
        <div className="lp-float-delayed bg-white rounded-2xl px-4 py-3 shadow-xl border border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center flex-shrink-0">
            <Icon name="verified_user" filled className="text-[18px] text-white" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Pay on approval</p>
            <p className="text-[11px] text-slate-500">Funds release when work is accepted</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── Page ───────────────────────── */

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const market = useLiveMarketplace();
  const { hash } = useLocation();
  const [activeTab, setActiveTab] = useState<'CLIENT' | 'FREELANCER'>('CLIENT');

  // The landing page is light-only (doesn't change the saved theme).
  useForceLightMode();

  // Smooth in-page scrolling while on this page.
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'smooth';
    return () => { root.style.scrollBehavior = prev; };
  }, []);

  // Arriving from another page via /#section — scroll to it once rendered.
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 100);
    return () => clearTimeout(t);
  }, [hash]);

  const dashPath = user?.role === 'FREELANCER' ? '/freelancer/dashboard' : '/client/dashboard';

  return (
    <div className="bg-white text-slate-900">

      <PublicHeader transparentAtTop />

      <main>

        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#f0f7ff] to-white -mt-16 pt-28 sm:pt-36 pb-20 sm:pb-24 px-5 sm:px-6">
          <div aria-hidden="true" className="lp-blob absolute -top-24 -right-40 w-[420px] h-[420px] sm:-top-40 sm:w-[700px] sm:h-[700px] rounded-full bg-secondary/5 pointer-events-none" />
          <div aria-hidden="true" className="lp-blob absolute bottom-0 -left-32 w-80 h-80 rounded-full bg-emerald-100/50 pointer-events-none" style={{ animationDelay: '-6s' }} />

          <div className="max-w-8xl mx-auto grid lg:grid-cols-2 gap-14 lg:gap-16 items-center relative z-10">
            <div>
              <div className="lp-hero-in inline-flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5 mb-6">
                <Icon name="lock" filled className="text-[14px] text-secondary" />
                <span className="text-xs font-semibold text-secondary uppercase tracking-wider">Escrow-protected freelancing</span>
              </div>

              <h1 className="lp-hero-in text-[40px] sm:text-[58px] leading-[1.05] font-extrabold text-slate-900 tracking-tight mb-6" style={{ animationDelay: '80ms' }}>
                Hire freelancers.<br />
                <span className="text-secondary">Pay only when</span> the work is done.
              </h1>

              <p className="lp-hero-in text-[15px] sm:text-[17px] text-slate-600 leading-relaxed mb-7 sm:mb-8 max-w-lg" style={{ animationDelay: '160ms' }}>
                Post a job, compare bids, and fund each milestone into escrow. Payment is released only when you
                approve the deliverable — with real-time chat and AI tools built in.
              </p>

              <div className="lp-hero-in flex flex-row gap-3 mb-8" style={{ animationDelay: '240ms' }}>
                <Link to={isAuthenticated ? dashPath : '/register?role=CLIENT'} className={`${btnPrimary} flex-1 sm:flex-none px-5 sm:px-6 py-3 group`}>
                  Post a Job
                  <Icon name="arrow_forward" className="text-[16px] transition-transform group-hover:translate-x-1" />
                </Link>
                <Link to="/browse" className={`${btnSecondary} flex-1 sm:flex-none px-5 sm:px-6 py-3`}>
                  <Icon name="search" className="text-[16px]" />
                  Find Work
                </Link>
              </div>

              <ul className="lp-hero-in flex flex-wrap items-center gap-x-5 gap-y-2" style={{ animationDelay: '320ms' }}>
                {['Free to join', 'No subscription fees', 'Pay only for approved work'].map(label => (
                  <li key={label} className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Icon name="check_circle" filled className="text-[16px] text-emerald-500" />
                    {label}
                  </li>
                ))}
              </ul>

              {!market.loading && market.openJobs > 0 && <LiveStats market={market} />}
            </div>

            <div className="lp-hero-in" style={{ animationDelay: '200ms' }}>
              <LiveJobsPanel market={market} />
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="py-16 sm:py-24 px-5 sm:px-6 bg-slate-50 scroll-mt-16">
          <div className="max-w-8xl mx-auto">
            <SectionHeading
              eyebrow="Features"
              title="Everything you need to hire and get hired"
              desc="From the first job post to the final payment, every step happens in one place."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
              {FEATURES.map(({ icon, title, desc, accent }, i) => (
                <Reveal key={title} delay={(i % 3) * 90}>
                  <div
                    className={[
                      'h-full rounded-2xl border p-5 sm:p-6 flex sm:block gap-4 hover:shadow-[0_8px_30px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 group',
                      accent ? 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200' : 'bg-white border-slate-200',
                    ].join(' ')}
                  >
                    <div className={`w-11 h-11 flex-shrink-0 rounded-xl flex items-center justify-center sm:mb-4 transition-transform duration-300 group-hover:scale-110 ${accent ? 'bg-emerald-500 text-white' : 'bg-secondary-fixed text-secondary'}`}>
                      <Icon name={icon} className="text-xl" />
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-slate-900 mb-1 sm:mb-2">{title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── Product preview ── */}
        <section id="product" className="py-16 sm:py-24 px-5 sm:px-6 bg-white scroll-mt-16 overflow-hidden">
          <div className="max-w-8xl mx-auto">
            <SectionHeading
              eyebrow="See it in action"
              title="One workspace for every project"
              desc="Milestones, payments, messages and AI help — all attached to the contract, so nothing gets lost."
            />
            <Reveal>
              <ProductPreview />
            </Reveal>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section id="how-it-works" className="py-16 sm:py-24 px-5 sm:px-6 bg-slate-50 scroll-mt-16">
          <div className="max-w-8xl mx-auto">
            <SectionHeading
              eyebrow="How it works"
              title="Up and running in three steps"
              desc="Whether you're hiring or looking for work, the flow is simple and transparent."
            />

            <div className="flex justify-center mb-10 sm:mb-14">
              <div role="tablist" aria-label="Choose your role" className="inline-flex bg-white border border-slate-200 rounded-xl p-1 gap-1">
                {(['CLIENT', 'FREELANCER'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    id={`tab-${tab}`}
                    aria-selected={activeTab === tab}
                    aria-controls="how-it-works-panel"
                    onClick={() => setActiveTab(tab)}
                    className={[
                      'px-5 sm:px-7 py-2.5 rounded-lg text-sm font-semibold transition-all',
                      activeTab === tab ? 'bg-secondary text-white shadow-sm' : 'text-slate-600 hover:text-slate-900',
                    ].join(' ')}
                  >
                    {tab === 'CLIENT' ? 'For Clients' : 'For Freelancers'}
                  </button>
                ))}
              </div>
            </div>

            <div
              id="how-it-works-panel"
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 relative max-w-md md:max-w-none mx-auto"
            >
              <div aria-hidden="true" className="hidden md:block absolute top-9 left-[22%] right-[22%] h-px bg-slate-300" />
              <div aria-hidden="true" className="md:hidden absolute left-7 top-10 bottom-10 w-px bg-slate-300" />
              {HOW_IT_WORKS[activeTab].map(({ icon, title, desc }, i) => (
                <div key={`${activeTab}-${title}`} className="lp-swap flex md:flex-col items-start md:items-center gap-5 md:gap-0 text-left md:text-center" style={{ animationDelay: `${i * 100}ms` }}>
                  <div className="relative z-10 flex-shrink-0 w-14 h-14 md:w-[72px] md:h-[72px] rounded-2xl bg-secondary flex items-center justify-center shadow-lg shadow-blue-100 md:mb-6">
                    <Icon name={icon} className="text-white text-2xl md:text-3xl" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border-2 border-secondary text-[10px] font-bold text-secondary flex items-center justify-center shadow">
                      {i + 1}
                    </span>
                  </div>
                  <div className="pt-1 md:pt-0">
                    <h3 className="text-[17px] font-bold text-slate-900 mb-1 md:mb-2">{title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed md:max-w-[280px]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center mt-10 sm:mt-14">
              <Link to={isAuthenticated ? dashPath : `/register?role=${activeTab}`} className={`${btnPrimary} px-8 py-3.5 group`}>
                {activeTab === 'CLIENT' ? 'Post Your First Job' : 'Create Your Free Profile'}
                <Icon name="arrow_forward" className="text-[16px] transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Escrow (dark statement section) ── */}
        <section className="relative py-20 sm:py-28 px-5 sm:px-6 bg-dark-navy overflow-hidden">
          <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          <div aria-hidden="true" className="lp-blob absolute -top-32 left-[calc(50%-400px)] w-[800px] h-[400px] rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

          <div className="relative max-w-8xl mx-auto">
            <Reveal className="text-center mb-12 sm:mb-16">
              <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4">Payment protection</p>
              <h2 className="text-[38px] sm:text-[56px] lg:text-[64px] font-extrabold text-white tracking-tight leading-[1.02] mb-6">
                Your money is safe<br />
                <span className="text-emerald-400">at every step.</span>
              </h2>
              <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                Clients never pay for work they haven't approved. Freelancers never start work that isn't funded.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <EscrowTimeline />
            </Reveal>
          </div>
        </section>

        {/* ── Mobile App (coming soon) ── */}
        <section className="py-16 sm:py-24 px-5 sm:px-6 bg-white overflow-hidden">
          <div className="max-w-8xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <Reveal>
              <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-full px-4 py-1.5 mb-6">
                <Icon name="smartphone" filled className="text-[14px] text-amber-600" />
                <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Mobile app · Coming soon</span>
              </div>

              <h2 className="text-[30px] sm:text-[36px] font-extrabold text-slate-900 tracking-tight mb-4 leading-tight">
                Take BidForge<br />
                <span className="text-secondary">everywhere</span>
              </h2>

              <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-md">
                We're building native apps for Android and iOS so you can manage bids, chat with clients and
                approve milestones from anywhere. Until then, BidForge works fully in your mobile browser.
              </p>

              <ul className="flex flex-col gap-3 mb-10">
                {APP_FEATURES.map(feat => (
                  <li key={feat} className="flex items-start gap-3">
                    <Icon name="check_circle" filled className="text-[18px] text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-slate-700 leading-relaxed">{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-3">
                {[
                  { icon: 'android',      label: 'Android' },
                  { icon: 'phone_iphone', label: 'iOS' },
                ].map(({ icon, label }) => (
                  <div
                    key={label}
                    aria-disabled="true"
                    className="inline-flex items-center gap-3 bg-slate-50 border border-slate-200 text-slate-500 pl-4 pr-5 py-2.5 rounded-xl cursor-not-allowed select-none"
                  >
                    <Icon name={icon} filled className="text-[22px] text-slate-400" />
                    <span className="flex flex-col leading-tight">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-600">Coming soon</span>
                      <span className="text-sm font-semibold text-slate-700">{label}</span>
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Phone illustration — placeholder UI only */}
            <Reveal delay={150} className="relative hidden sm:flex justify-center lg:justify-end">
              <div aria-hidden="true" className="lp-float relative w-[230px] h-[460px] bg-slate-900 rounded-[40px] p-[10px] shadow-[0_32px_80px_rgba(0,0,0,0.25)] flex-shrink-0">
                <div className="absolute -right-[3px] top-[90px] w-[3px] h-10 bg-slate-700 rounded-r-sm" />
                <div className="absolute -left-[3px] top-[70px] w-[3px] h-8 bg-slate-700 rounded-l-sm" />
                <div className="absolute -left-[3px] top-[110px] w-[3px] h-8 bg-slate-700 rounded-l-sm" />

                <div className="w-full h-full bg-white rounded-[32px] overflow-hidden flex flex-col">
                  <div className="bg-secondary px-4 pt-3 pb-2 flex items-center justify-center flex-shrink-0">
                    <div className="w-12 h-3 bg-slate-900/60 rounded-full" />
                  </div>
                  <div className="bg-secondary px-4 pb-5 flex-shrink-0">
                    <div className="h-2 w-16 bg-white/40 rounded mb-2" />
                    <div className="h-3 w-24 bg-white rounded" />
                  </div>

                  <div className="flex-1 bg-slate-50 p-3 flex flex-col gap-2 overflow-hidden">
                    <div className="grid grid-cols-2 gap-2">
                      {['gavel', 'payments'].map(ic => (
                        <div key={ic} className="bg-white rounded-xl p-2.5 border border-slate-100">
                          <Icon name={ic} className="text-[14px] text-secondary" />
                          <div className="h-2 w-10 bg-slate-100 rounded mt-1.5" />
                          <div className="h-3 w-8 bg-slate-200 rounded mt-1.5" />
                        </div>
                      ))}
                    </div>

                    {[
                      { ic: 'check_circle',  label: 'Milestone approved', tint: 'bg-emerald-100 text-emerald-600' },
                      { ic: 'notifications', label: 'New bid received',   tint: 'bg-blue-100 text-secondary' },
                      { ic: 'forum',         label: 'New message',        tint: 'bg-amber-100 text-amber-600' },
                    ].map(({ ic, label, tint }) => (
                      <div key={label} className="bg-white rounded-xl p-2.5 border border-slate-100 flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${tint}`}>
                          <Icon name={ic} filled className="text-[12px]" />
                        </div>
                        <div className="flex-1">
                          <p className="text-[9px] font-bold text-slate-800">{label}</p>
                          <div className="h-1.5 w-14 bg-slate-100 rounded mt-1" />
                        </div>
                      </div>
                    ))}

                    <div className="mt-auto bg-white rounded-xl border border-slate-100 flex items-center justify-around py-2">
                      {['home', 'search', 'forum', 'person'].map((ic, i) => (
                        <Icon key={ic} name={ic} filled={i === 0} className={`text-[16px] ${i === 0 ? 'text-secondary' : 'text-slate-400'}`} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section id="faq" className="py-16 sm:py-24 px-5 sm:px-6 bg-slate-50 scroll-mt-16">
          <div className="max-w-3xl mx-auto">
            <SectionHeading eyebrow="FAQ" title="Frequently asked questions" desc="Everything you need to know before you get started." />
            <div className="flex flex-col gap-3">
              {FAQS.map(({ q, a }, i) => (
                <Reveal key={q} delay={i * 60}>
                  <details className="group bg-white border border-slate-200 rounded-2xl open:shadow-sm open:border-blue-200 transition-colors">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-[15px] font-semibold text-slate-900 [&::-webkit-details-marker]:hidden">
                      {q}
                      <Icon name="expand_more" className="text-slate-400 text-[22px] transition-transform duration-300 group-open:rotate-180 flex-shrink-0" />
                    </summary>
                    <p className="lp-swap px-6 pb-5 -mt-1 text-sm text-slate-600 leading-relaxed">{a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA banner ── */}
        <section className="py-16 sm:py-24 px-5 sm:px-6 bg-white">
          <Reveal className="max-w-8xl mx-auto">
            <div className="relative bg-secondary rounded-3xl px-6 sm:px-8 py-12 sm:py-20 text-center overflow-hidden">
              <div aria-hidden="true" className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3 pointer-events-none" />
              <div aria-hidden="true" className="absolute bottom-0 left-0 w-56 h-56 bg-emerald-300/10 rounded-full translate-y-1/2 -translate-x-1/3 pointer-events-none" />

              <div className="relative z-10">
                <h2 className="text-[30px] sm:text-[38px] font-extrabold text-white tracking-tight mb-4 leading-tight">
                  Ready to start forging<br className="hidden sm:block" /> your future?
                </h2>
                <p className="text-[15px] sm:text-[17px] text-white/80 max-w-xl mx-auto mb-8 sm:mb-10 leading-relaxed">
                  Create a free account in under a minute — as a client to hire, or as a freelancer to find work.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    to={isAuthenticated ? dashPath : '/register?role=CLIENT'}
                    className="w-full max-w-[260px] sm:w-auto sm:max-w-none text-center bg-white text-secondary px-8 py-3.5 rounded-xl text-sm font-bold hover:bg-slate-50 hover:-translate-y-0.5 transition-all shadow-lg"
                  >
                    Hire Talent
                  </Link>
                  <Link
                    to={isAuthenticated ? dashPath : '/register?role=FREELANCER'}
                    className="w-full max-w-[260px] sm:w-auto sm:max-w-none text-center bg-white/10 border border-white/30 text-white px-8 py-3.5 rounded-xl text-sm font-bold hover:bg-white/20 hover:-translate-y-0.5 transition-all"
                  >
                    Find Freelance Work
                  </Link>
                </div>
                <p className="text-white/70 text-xs mt-6">Free to join · No subscription fees · Pay only for approved work</p>
              </div>
            </div>
          </Reveal>
        </section>

      </main>

      <PublicFooter />

    </div>
  );
}
