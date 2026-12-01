import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BidForgeLogo } from '@/components/ui/BidForgeLogo';
import { useAuth } from '@/context/AuthContext';
import { Icon } from './motion';
import { btnPrimary, btnSecondary } from './styles';

const NAV_LINKS = [
  { label: 'Browse Jobs',  section: null,           path: '/browse' },
  { label: 'Product',      section: 'product',      path: null },
  { label: 'How It Works', section: 'how-it-works', path: null },
  { label: 'FAQ',          section: 'faq',          path: null },
] as const;

const SPY_SECTIONS = NAV_LINKS.flatMap(l => (l.section ? [l.section] : []));

/** Tracks which in-page section is currently in the middle of the viewport. */
function useActiveSection(ids: readonly string[], enabled: boolean) {
  const [active, setActive] = useState('');
  useEffect(() => {
    if (!enabled || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(e => {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive(cur => (cur === e.target.id ? '' : cur));
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [ids, enabled]);
  return active;
}

function NavItem({
  label, to, isAnchor, active, mobile = false, onClick,
}: { label: string; to: string; isAnchor: boolean; active: boolean; mobile?: boolean; onClick?: () => void }) {
  const cls = mobile
    ? [
        'flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors border-l-2',
        active ? 'bg-blue-50 text-secondary border-secondary' : 'text-slate-600 border-transparent hover:bg-slate-50 hover:text-slate-900',
      ].join(' ')
    : [
        'group relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
        active ? 'text-secondary bg-blue-50/70' : 'text-slate-600 hover:text-secondary hover:bg-slate-50',
      ].join(' ');

  const content = (
    <>
      {label}
      {mobile ? (
        active && <Icon name="chevron_right" className="text-[18px]" />
      ) : (
        <span
          aria-hidden="true"
          className={[
            'absolute left-3.5 right-3.5 -bottom-[1px] h-[2px] rounded-full bg-secondary origin-center transition-transform duration-300 ease-out',
            active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
          ].join(' ')}
        />
      )}
    </>
  );

  const current = active ? (isAnchor ? 'location' : 'page') : undefined;
  return isAnchor
    ? <a href={to} className={cls} onClick={onClick} aria-current={current}>{content}</a>
    : <Link to={to} className={cls} onClick={onClick} aria-current={current}>{content}</Link>;
}

/**
 * Light header shared by the public pages (landing, browse).
 * On the landing page it blends into the hero until you scroll.
 */
export function PublicHeader({ transparentAtTop = false }: { transparentAtTop?: boolean }) {
  const { pathname } = useLocation();
  const { isAuthenticated, user } = useAuth();
  const onLanding = pathname === '/';
  const activeSection = useActiveSection(SPY_SECTIONS, onLanding);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 8);
    handler();
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const dashPath = user?.role === 'FREELANCER' ? '/freelancer/dashboard' : '/client/dashboard';
  const solid = !transparentAtTop || scrolled || menuOpen;

  const items = NAV_LINKS.map(l => {
    if (l.path) return { label: l.label, to: l.path, isAnchor: false, active: pathname === l.path };
    // On the landing page, sections are in-page anchors; elsewhere, link back to them.
    return onLanding
      ? { label: l.label, to: `#${l.section}`, isAnchor: true, active: activeSection === l.section }
      : { label: l.label, to: `/#${l.section}`, isAnchor: false, active: false };
  });

  const plainLink = 'px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-secondary hover:bg-slate-50 transition-colors';

  return (
    <header
      className={[
        'sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300',
        solid
          ? 'bg-white border-slate-200/70 shadow-[0_1px_12px_rgba(0,0,0,0.06)]'
          : 'bg-transparent border-transparent',
      ].join(' ')}
    >
      <div className="max-w-8xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <Link to="/" className="flex-shrink-0" aria-label="BidForge home">
          <BidForgeLogo variant="dark" />
        </Link>

        <nav className="hidden md:flex items-center gap-1 flex-1 justify-center" aria-label="Main">
          {items.map(item => <NavItem key={item.label} {...item} />)}
        </nav>

        <div className="flex items-center gap-2 flex-shrink-0">
          {isAuthenticated ? (
            <Link to={dashPath} className={`${btnPrimary} px-4 py-2 rounded-lg shadow-sm`}>Dashboard</Link>
          ) : (
            <>
              {pathname !== '/login' && (
                <Link to="/login" className={`${plainLink} hidden sm:block`}>Log In</Link>
              )}
              {pathname !== '/register' && (
                <Link to="/register" className={`${btnPrimary} px-4 py-2 rounded-lg shadow-sm hidden sm:inline-flex`}>
                  {pathname === '/login' ? 'Sign Up Free' : 'Get Started Free'}
                </Link>
              )}
            </>
          )}
          <button
            type="button"
            className="md:hidden w-10 h-10 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(o => !o)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="text-[24px]" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="lp-swap md:hidden border-t border-slate-100 bg-white px-6 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {items.map(item => <NavItem key={item.label} {...item} mobile onClick={() => setMenuOpen(false)} />)}
          </nav>
          {!isAuthenticated && (
            <div className={`grid gap-3 mt-4 pt-4 border-t border-slate-100 ${pathname === '/login' || pathname === '/register' ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {pathname !== '/login' && <Link to="/login" className={`${btnSecondary} py-2.5`}>Log In</Link>}
              {pathname !== '/register' && <Link to="/register" className={`${btnPrimary} py-2.5 shadow-sm`}>Sign Up</Link>}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
