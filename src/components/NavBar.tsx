import { NavLink } from 'react-router-dom';
import { BusFront, History, Home, Settings } from 'lucide-react';
import clsx from '@/utils/clsx';

const LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/journey', label: 'Journey', icon: BusFront },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function NavBar() {
  return (
    <>
      {/* Desktop / tablet top bar */}
      <header className="hidden sm:flex sticky top-0 z-40 items-center justify-between px-6 lg:px-10 py-4 backdrop-blur-xl bg-white/70 dark:bg-transit-ink/70 border-b border-slate-200/70 dark:border-white/10">
        <NavLink to="/" className="flex items-center gap-2.5 font-display font-bold text-lg text-transit-ink dark:text-white">
          <span className="grid place-items-center h-9 w-9 rounded-xl bg-transit-blue text-white shadow-glow">
            <BusFront size={20} strokeWidth={2.4} />
          </span>
          WakeMe <span className="text-transit-blue dark:text-transit-blue-light">Bus</span>
        </NavLink>
        <nav className="flex items-center gap-1">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-transit-blue/10 text-transit-blue dark:text-transit-blue-light'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5',
                )
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 flex items-stretch justify-around backdrop-blur-xl bg-white/85 dark:bg-transit-ink/85 border-t border-slate-200/70 dark:border-white/10 pb-[env(safe-area-inset-bottom)]">
        {LINKS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                isActive ? 'text-transit-blue dark:text-transit-blue-light' : 'text-slate-400 dark:text-slate-500',
              )
            }
          >
            <Icon size={20} />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
