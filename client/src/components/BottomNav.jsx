import { FilePlus2, History, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function BottomNav() {
  const linkClass = ({ isActive }) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
      isActive ? 'text-brand-700' : 'text-slate-500 hover:text-slate-800'
    }`;

  return (
    <nav className="safe-bottom fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
      <div className="flex items-stretch">
        <NavLink to="/" end className={linkClass}>
          <FilePlus2 className="h-5 w-5" />
          <span>New Bill</span>
        </NavLink>
        <NavLink to="/history" className={linkClass}>
          <History className="h-5 w-5" />
          <span>Bills</span>
        </NavLink>
        <NavLink to="/settings" className={linkClass}>
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </NavLink>
      </div>
    </nav>
  );
}
