import Link from 'next/link';
import { Suspense } from 'react';
import { MobileNav, type NavLink } from '@/components/MobileNav';
import { NavLinks } from '@/components/NavLinks';
import { NavSearch } from '@/components/NavSearch';

const navStyles = `
  .nav-link {
    display: inline-flex; align-items: center; min-height: 34px; padding: 0 12px; border-radius: 8px;
    color: var(--ink-2); font-size: 14px; font-weight: 500;
    transition: color 0.15s ease, background 0.15s ease;
  }
  .nav-link:hover, .nav-link:focus-visible { color: var(--ink); background: var(--card); }
  .nav-link[aria-current="page"] { color: var(--ink); background: var(--panel); }
  /* HoopCoach is another site: an outlined button with an outbound mark. */
  .nav-link-live { margin-left: 6px; border: 1px solid var(--line-strong); color: var(--ink); gap: 6px; }
  .nav-link-live::after { content: '\\2197'; font-size: 12px; color: var(--key); }
  .nav-link-live:hover, .nav-link-live:focus-visible { border-color: var(--fog); background: var(--card); }
  .nav-panel .nav-link-live { margin-left: 0; border: 0; }
  .nav-search::placeholder { color: var(--fog); }
  .nav-search:focus { border-color: var(--key); }
  .nav-search-form { display: flex; }
  .nav-search-form .nav-search {
    width: 160px; background: var(--card); border: 1px solid var(--line); border-radius: 999px;
    color: var(--ink); font-size: 13px; padding: 7px 14px; outline: none;
    transition: border-color 0.15s ease;
  }
  /* The box is narrow; let its suggestions open wider, toward the page. */
  .nav-search-form .biq-typeahead { left: auto; width: 300px; }
  @media (max-width: 900px) { .nav-desktop .nav-search-form { display: none; } }
  @media (max-width: 720px) { .nav-tagline { display: none; } }

  .nav-mobile { display: none; }
  @media (max-width: 760px) {
    .nav-desktop { display: none !important; }
    .nav-mobile { display: block; }
  }
  .nav-menu-button {
    font-family: var(--font-body); font-size: 14px; font-weight: 600; color: var(--ink);
    background: transparent; border: 1px solid var(--line-strong); border-radius: var(--radius);
    padding: 8px 14px; min-height: 40px; cursor: pointer;
  }
  .nav-panel {
    position: absolute; left: 0; right: 0; top: 64px;
    background: var(--paper); border-bottom: 1px solid var(--line);
    padding: 8px 24px 20px;
  }
  .nav-panel[hidden] { display: none; }
  .nav-panel nav { display: flex; flex-direction: column; }
  .nav-panel-link {
    display: block; padding: 14px 0; border-bottom: 1px solid var(--line);
    font-size: 17px; font-weight: 500; color: var(--ink);
  }
  .nav-panel-link[aria-current="page"] { color: var(--key); font-weight: 600; }
  .nav-panel-search { margin-top: 16px; }
  .nav-panel-search .nav-search {
    width: 100%; background: var(--card); border: 1px solid var(--line-strong); border-radius: var(--radius);
    color: var(--ink); font-size: 16px; padding: 11px 14px; outline: none;
  }
`;

const navLinks: NavLink[] = [
  { href: '/players',                 label: 'Players',     external: false },
  { href: '/leaderboard',             label: 'Leaderboard', external: false },
  { href: '/teams',                   label: 'Teams',       external: false },
  { href: '/compare?a=2544&b=201939', label: 'Compare',     external: false },
  { href: '/model',                   label: 'Methodology', external: false },
  { href: 'https://biq-coach.vercel.app', label: 'HoopCoach', external: true },
];

export function Navbar() {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 200,
        background: 'rgba(19, 18, 16, 0.88)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderBottom: '1px solid var(--line)',
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
        }}
      >
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            aria-hidden
            style={{
              width: 10,
              height: 10,
              background: 'var(--key)',
              borderRadius: 3,
              flexShrink: 0,
            }}
          />
          <span
            className="biq-display"
            style={{ fontSize: 22, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.02em' }}
          >
            BIQ
          </span>
          <span className="nav-tagline" style={{ fontSize: 13, color: 'var(--fog)' }}>
            Basketball Intelligence
          </span>
        </Link>

        <div className="nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <nav style={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <NavLinks links={navLinks} className="nav-link" />
          </nav>

          <NavSearch className="nav-search-form" />
        </div>

        {/* useSearchParams needs a Suspense boundary to keep pages static. */}
        <Suspense fallback={null}>
          <MobileNav links={navLinks} />
        </Suspense>
      </div>

      <style dangerouslySetInnerHTML={{ __html: navStyles }} />
    </header>
  );
}
