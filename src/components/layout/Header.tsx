import { NavLink } from 'react-router-dom';
import { HelpCircle } from 'lucide-react';
import { RegionSearchBar } from '@/components/panels/RegionSearchBar';

const NAV_ITEMS = [
  { to: '/explore', label: 'Explore' },
  { to: '/analyze', label: 'Analyze' },
  { to: '/compare', label: 'Compare' },
  { to: '/data', label: 'Data' },
  { to: '/upload', label: 'Upload' },
  { to: '/report', label: 'Report' },
  { to: '/docs', label: 'Docs' },
];

export function Header() {
  return (
      <header className="h-12 shrink-0 bg-white text-slate-900 border-b border-slate-200 px-4 flex items-center justify-between gap-4 z-30">
        <div className="flex items-center gap-6 min-w-0">
          <NavLink
            to="/explore"
            className="flex items-center gap-2 shrink-0 focus:outline-none group"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-teal-600 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
              <ellipse cx="12" cy="12" rx="4.5" ry="9" stroke="currentColor" strokeWidth="1.4" />
              <path d="M3.5 12h17" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="12" cy="12" r="2" fill="#0F172A" />
            </svg>
            <span className="text-[13.5px] font-semibold tracking-tight text-slate-900 whitespace-nowrap">
              Geointelligence Lab
            </span>
          </NavLink>

          <nav className="hidden lg:flex items-center gap-0.5" aria-label="Main navigation">
            {NAV_ITEMS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded-md text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <RegionSearchBar />
          <NavLink
            to="/panduan"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors shrink-0 ${
                isActive
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'text-teal-700 bg-teal-50 border-teal-200/80 hover:bg-teal-100/80'
              }`
            }
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Panduan</span>
          </NavLink>
        </div>
      </header>
  );
}
