import { useEffect, useState } from 'react';
import { Icon, prefersReducedMotion, useInView } from './motion';

type Tab = 'contract' | 'chat' | 'ai';

const TABS: { id: Tab; icon: string; label: string; short: string; path: string }[] = [
  { id: 'contract', icon: 'description',  label: 'Contract workspace', short: 'Contract', path: 'contracts' },
  { id: 'chat',     icon: 'forum',        label: 'Real-time chat',     short: 'Chat',     path: 'messages' },
  { id: 'ai',       icon: 'auto_awesome', label: 'AI assistant',       short: 'AI',       path: 'client/post-job' },
];

/* ── Contract workspace ── */
const MILESTONES = [
  { title: 'Wireframes & user flows', amount: '$400', status: 'Approved',  cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'check_circle' },
  { title: 'High-fidelity designs',   amount: '$600', status: 'Approved',  cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: 'check_circle' },
  { title: 'Frontend build',          amount: '$900', status: 'Submitted', cls: 'bg-blue-50 text-secondary border-blue-200',         icon: 'upload_file' },
  { title: 'Launch & handover',       amount: '$300', status: 'Pending',   cls: 'bg-slate-50 text-slate-600 border-slate-200',      icon: 'schedule' },
];

function ContractView() {
  return (
    <div className="grid md:grid-cols-[1fr_240px] gap-5">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Contract</p>
            <h4 className="text-lg font-bold text-slate-900">Website redesign</h4>
          </div>
          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">ACTIVE</span>
        </div>

        <div className="mb-5">
          <div className="flex justify-between text-xs text-slate-600 mb-1.5">
            <span>2 of 4 milestones approved</span><span className="font-semibold">50%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-secondary to-emerald-500" />
          </div>
        </div>

        <ul className="space-y-2.5">
          {MILESTONES.map((m, i) => (
            <li key={m.title} className="lp-swap flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-white" style={{ animationDelay: `${i * 70}ms` }}>
              <Icon name={m.icon} filled className={`text-[20px] ${m.status === 'Pending' ? 'text-slate-400' : m.status === 'Submitted' ? 'text-secondary' : 'text-emerald-500'}`} />
              <span className="flex-1 text-sm font-medium text-slate-800 truncate">{m.title}</span>
              <span className="text-sm font-semibold text-slate-700">{m.amount}</span>
              <span className={`hidden sm:inline text-[11px] font-semibold px-2 py-0.5 rounded-full border ${m.cls}`}>{m.status}</span>
            </li>
          ))}
        </ul>
      </div>

      <aside className="rounded-xl bg-slate-50 border border-slate-100 p-4 flex flex-col gap-4">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">In escrow</p>
          <p className="text-2xl font-extrabold text-slate-900">$900</p>
          <p className="text-xs text-emerald-700 flex items-center gap-1 mt-1"><Icon name="lock" filled className="text-[13px]" /> Held until approval</p>
        </div>
        <div className="h-px bg-slate-200" />
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Released</p>
          <p className="text-2xl font-extrabold text-emerald-600">$1,000</p>
        </div>
        <button type="button" tabIndex={-1} className="mt-auto self-center md:self-stretch w-full max-w-[220px] md:max-w-none bg-secondary text-white text-sm font-semibold rounded-lg py-2.5 px-6">
          Review submission
        </button>
      </aside>
    </div>
  );
}

/* ── Chat ── */
function ChatView() {
  const msgs = [
    { me: false, text: 'Hi! I pushed the frontend build to the staging link.' },
    { me: true,  text: 'Looks great — the checkout flow is really smooth.' },
    { me: false, text: 'Thanks! I attached the handover notes too.', file: 'handover-notes.pdf' },
    { me: true,  text: 'Approving the milestone now 🎉' },
  ];
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-100">
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-emerald-500 flex items-center justify-center text-white">
            <Icon name="person" filled className="text-[20px]" />
          </div>
          <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-slate-900">Freelancer</p>
          <p className="text-xs text-emerald-600">Online · Website redesign</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {msgs.map((m, i) => (
          <div key={i} className={`lp-swap flex ${m.me ? 'justify-end' : 'justify-start'}`} style={{ animationDelay: `${i * 220}ms` }}>
            <div className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${m.me ? 'bg-secondary text-white rounded-br-md' : 'bg-slate-100 text-slate-800 rounded-bl-md'}`}>
              {m.text}
              {m.file && (
                <div className="mt-2 flex items-center gap-2 bg-white rounded-lg px-2.5 py-1.5 text-xs text-slate-700 border border-slate-200">
                  <Icon name="picture_as_pdf" className="text-[16px] text-red-500" /> {m.file}
                </div>
              )}
              {m.me && (
                <div className="flex justify-end mt-1">
                  <Icon name="done_all" className="text-[14px] text-white/80" />
                </div>
              )}
            </div>
          </div>
        ))}
        <div className="lp-swap flex items-center gap-1 bg-slate-100 rounded-2xl rounded-bl-md px-4 py-3 w-fit" style={{ animationDelay: '900ms' }}>
          {[0, 1, 2].map(d => (
            <span key={d} className="lp-dot w-1.5 h-1.5 rounded-full bg-slate-500" style={{ animationDelay: `${d * 160}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── AI assistant (typewriter) ── */
const AI_PROMPT = 'Write a job description for a React developer to build a booking dashboard';
const AI_OUTPUT =
  'We are looking for an experienced React developer to build a responsive booking dashboard. ' +
  'You will turn Figma designs into reusable TypeScript components, integrate a REST API, and ' +
  'implement calendar views with real-time availability.\n\nRequired skills: React, TypeScript, Tailwind CSS, REST APIs.';

function AiView() {
  const [chars, setChars] = useState(prefersReducedMotion() ? AI_OUTPUT.length : 0);

  useEffect(() => {
    if (chars >= AI_OUTPUT.length) return;
    const t = setTimeout(() => setChars(c => Math.min(AI_OUTPUT.length, c + 3)), 18);
    return () => clearTimeout(t);
  }, [chars]);

  const done = chars >= AI_OUTPUT.length;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
          <Icon name="person" filled className="text-[16px] text-slate-600" />
        </div>
        <div className="bg-slate-100 rounded-2xl rounded-tl-md px-4 py-2.5 text-sm text-slate-800">{AI_PROMPT}</div>
      </div>

      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-secondary to-emerald-500 flex items-center justify-center flex-shrink-0">
          <Icon name="auto_awesome" filled className="text-[16px] text-white" />
        </div>
        <div className="flex-1 rounded-2xl rounded-tl-md border border-blue-100 bg-blue-50/50 px-4 py-3">
          <p className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2">Generated description</p>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line min-h-[120px]">
            {AI_OUTPUT.slice(0, chars)}
            {!done && <span className="lp-caret inline-block w-[2px] h-4 bg-secondary align-middle ml-0.5" />}
          </p>
          <div className={`flex flex-wrap gap-2 mt-3 transition-opacity duration-500 ${done ? 'opacity-100' : 'opacity-0'}`}>
            {['Use this description', 'Suggest milestones', 'Regenerate'].map((l, i) => (
              <span key={l} className={`text-xs font-semibold px-3 py-1.5 rounded-lg ${i === 0 ? 'bg-secondary text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>{l}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Section ── */
export function ProductPreview() {
  const [tab, setTab] = useState<Tab>('contract');
  const [ref, inView] = useInView<HTMLDivElement>(0.25);
  const active = TABS.find(t => t.id === tab)!;

  return (
    <div ref={ref}>
      <div role="tablist" aria-label="Product preview" className="flex justify-center gap-2 mb-6 sm:mb-8">
        {TABS.map(t => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`preview-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls="preview-panel"
            onClick={() => setTab(t.id)}
            className={[
              'inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border whitespace-nowrap',
              tab === t.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-200'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900',
            ].join(' ')}
          >
            <Icon name={t.icon} className="text-[18px]" />
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="relative max-w-5xl mx-auto">
        <div aria-hidden="true" className="absolute -inset-x-4 sm:-inset-x-10 -inset-y-8 bg-gradient-to-tr from-blue-100/60 via-transparent to-emerald-100/60 blur-3xl rounded-full pointer-events-none" />

        <div className="relative bg-white rounded-2xl border border-slate-200 shadow-[0_30px_80px_rgba(15,23,42,0.12)] overflow-hidden">
          <div aria-hidden="true" className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="flex-1 max-w-sm bg-white rounded-md h-6 flex items-center gap-1.5 px-3 text-[11px] text-slate-500 border border-slate-200 mx-3">
              <Icon name="lock" className="text-[11px] text-slate-400" />
              bidforge.io/{active.path}
            </div>
          </div>

          <div
            id="preview-panel"
            role="tabpanel"
            aria-labelledby={`preview-tab-${tab}`}
            className="p-4 sm:p-7 min-h-[400px] sm:min-h-[420px]"
          >
            {inView && (
              <div key={tab} className="lp-swap h-full">
                {tab === 'contract' && <ContractView />}
                {tab === 'chat' && <ChatView />}
                {tab === 'ai' && <AiView />}
              </div>
            )}
          </div>
        </div>

        <p className="relative text-center text-xs text-slate-500 mt-4">Illustrative preview with example content.</p>
      </div>
    </div>
  );
}
