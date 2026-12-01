import { useEffect, useState } from 'react';
import { Icon, prefersReducedMotion, useInView } from './motion';

const STEPS = [
  {
    icon: 'account_balance_wallet', title: 'Client funds', desc: 'The milestone amount is placed in escrow before work begins.',
    status: 'Funded', pill: 'bg-amber-400/15 text-amber-300 border-amber-300/30',
    note: 'Funds secured in escrow', noteIcon: 'lock',
  },
  {
    icon: 'upload_file', title: 'Freelancer delivers', desc: 'Work is submitted against the funded milestone.',
    status: 'Submitted', pill: 'bg-sky-400/15 text-sky-300 border-sky-300/30',
    note: 'Waiting for client review', noteIcon: 'hourglass_top',
  },
  {
    icon: 'fact_check', title: 'Client approves', desc: 'The client reviews the work or requests a revision.',
    status: 'Approved', pill: 'bg-emerald-400/15 text-emerald-300 border-emerald-300/30',
    note: 'Deliverable accepted', noteIcon: 'thumb_up',
  },
  {
    icon: 'payments', title: 'Payment released', desc: 'Escrowed funds are released to the freelancer.',
    status: 'Released', pill: 'bg-emerald-400 text-emerald-950 border-emerald-300',
    note: 'Paid to freelancer', noteIcon: 'check_circle',
  },
];

const INTERVAL = 2600;

export function EscrowTimeline() {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!inView || paused || prefersReducedMotion()) return;
    const t = setTimeout(() => setStep(s => (s + 1) % STEPS.length), INTERVAL);
    return () => clearTimeout(t);
  }, [inView, paused, step]);

  const current = STEPS[step];
  const progress = (step / (STEPS.length - 1)) * 100;

  return (
    <div
      ref={ref}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Stepper */}
      <div className="relative mb-10 sm:mb-14">
        <div aria-hidden="true" className="hidden md:block absolute top-6 left-[12.5%] right-[12.5%] h-[2px] bg-white/10 rounded-full">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-[width] duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ol className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={active ? 'step' : undefined}
                  className="group w-full flex flex-col items-center text-center focus-visible:outline-none"
                >
                  <span
                    className={[
                      'relative z-10 w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-500',
                      active
                        ? 'bg-emerald-400 border-emerald-300 text-emerald-950 scale-110 shadow-[0_0_0_8px_rgba(52,211,153,0.15)]'
                        : done
                          ? 'bg-emerald-400/20 border-emerald-400/60 text-emerald-300'
                          : 'bg-white/5 border-white/15 text-slate-400 group-hover:border-white/40',
                      'group-focus-visible:ring-2 group-focus-visible:ring-emerald-300 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-dark-navy',
                    ].join(' ')}
                  >
                    <Icon name={done ? 'check' : s.icon} className="text-[22px]" />
                  </span>
                  <span className={`mt-3 sm:mt-4 text-sm sm:text-[15px] font-bold transition-colors ${active ? 'text-white' : 'text-slate-300'}`}>{s.title}</span>
                  <span className="mt-1.5 text-[13px] sm:text-sm text-slate-400 leading-relaxed max-w-[220px]">{s.desc}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Live milestone card */}
      <div className="max-w-md mx-auto">
        <div className="relative rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur p-5 sm:p-6 shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Example milestone</p>
              <p className="text-base font-bold text-white mt-0.5">Frontend build</p>
            </div>
            <span key={current.status} className={`lp-swap text-[11px] font-bold px-2.5 py-1 rounded-full border ${current.pill}`}>
              {current.status}
            </span>
          </div>

          <div className="flex items-end justify-between mb-5">
            <p className="text-3xl font-extrabold text-white tracking-tight">$900</p>
            <p key={current.note} className="lp-swap text-sm text-emerald-300 flex items-center gap-1.5">
              <Icon name={current.noteIcon} filled className="text-[16px]" />
              {current.note}
            </p>
          </div>

          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-[width] duration-700 ease-out"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
