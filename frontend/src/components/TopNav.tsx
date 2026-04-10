import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'Library' },
  { to: '/upload', label: 'Upload' },
  { to: '/search', label: 'Search' },
  { to: '/review', label: 'Review' },
];

export default function TopNav() {
  return (
    <header
      className="fixed top-0 w-full z-50 flex items-center justify-between px-8 h-16"
      style={{
        background: 'rgba(248,246,242,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(0,0,0,0.07)',
        boxShadow: '0 1px 0 rgba(0,0,0,0.04), 0 4px 20px rgba(0,0,0,0.03)',
      }}
    >
      <div className="flex items-center gap-10">
        {/* Logo — Cormorant display serif */}
        <span
          className="text-2xl font-display font-semibold tracking-tightest text-on-surface"
          style={{ letterSpacing: '-0.05em', lineHeight: 1 }}
        >
          SAPL
        </span>

        <nav className="hidden md:flex items-center gap-8">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `text-[13px] font-medium tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <span className="relative">
                  {label}
                  {isActive && (
                    <span className="absolute -bottom-[22px] left-0 right-0 h-[1.5px] bg-on-surface rounded-full" />
                  )}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-2 text-on-surface-variant/70 hover:text-on-surface hover:bg-surface-container-low rounded-full transition-all duration-200">
          <span className="material-symbols-outlined text-[18px]">notifications</span>
        </button>
        <button className="p-2 text-on-surface-variant/70 hover:text-on-surface hover:bg-surface-container-low rounded-full transition-all duration-200">
          <span className="material-symbols-outlined text-[18px]">account_circle</span>
        </button>
      </div>
    </header>
  );
}
