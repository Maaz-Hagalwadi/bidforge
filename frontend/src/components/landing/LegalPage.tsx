import { useEffect, type ReactNode } from 'react';
import { PublicHeader } from './PublicHeader';
import { PublicFooter } from './PublicFooter';
import { useForceLightMode } from './useForceLightMode';

// TODO: replace with the real support/legal contact address before launch.
export const LEGAL_CONTACT_EMAIL = 'support@bidforge.io';

export interface LegalSection {
  id: string;
  title: string;
  body: ReactNode;
}

export function LegalPage({
  title, intro, updated, sections,
}: { title: string; intro: string; updated: string; sections: LegalSection[] }) {
  useForceLightMode();
  useEffect(() => { document.title = `${title} — BidForge`; window.scrollTo(0, 0); }, [title]);

  return (
    <div className="bg-white text-slate-900 min-h-screen flex flex-col">
      <PublicHeader />

      <section className="bg-gradient-to-b from-[#f0f7ff] to-white px-6 pt-16 pb-10">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-bold text-secondary uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-[36px] sm:text-[44px] font-extrabold tracking-tight mb-4">{title}</h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">{intro}</p>
          <p className="text-sm text-slate-500 mt-4">Last updated: {updated}</p>
        </div>
      </section>

      <main className="flex-1 px-6 pb-24">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-[220px_1fr] gap-12">
          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">On this page</p>
              <ol className="flex flex-col gap-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-slate-600 hover:text-secondary transition-colors">
                      {i + 1}. {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="flex flex-col gap-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="text-xl font-bold text-slate-900 mb-3">{i + 1}. {s.title}</h2>
                <div className="text-[15px] text-slate-600 leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_strong]:text-slate-800">
                  {s.body}
                </div>
              </section>
            ))}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
              <p className="text-sm text-slate-700">
                Questions about this page? Contact us at{' '}
                <a href={`mailto:${LEGAL_CONTACT_EMAIL}`} className="font-semibold text-secondary hover:underline">{LEGAL_CONTACT_EMAIL}</a>.
              </p>
            </div>
          </article>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
