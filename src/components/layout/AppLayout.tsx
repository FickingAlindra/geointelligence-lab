import { Outlet, NavLink } from 'react-router-dom';
import { Header } from './Header';
import { NAV_ITEMS } from './navItems';

export function AppLayout() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50 text-slate-900">
      <Header />
      <nav
        className="lg:hidden flex items-center gap-1 px-3 py-1.5 bg-slate-50 border-b border-slate-200 overflow-x-auto"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-200/60'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
