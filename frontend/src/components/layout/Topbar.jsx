import { Menu, Bell } from 'lucide-react';

export default function Topbar({ onMenuClick, title }) {
  return (
    <header className="sticky top-4 z-10 glass-panel rounded-2xl mx-4 lg:mx-6 px-4 lg:px-6 py-3.5 mb-4 border border-white/60 animate-slide-up">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-slate-100/50 rounded-xl transition-colors"
          >
            <Menu size={20} className="text-slate-600" />
          </button>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative p-2.5 bg-white/50 hover:bg-white/80 rounded-xl transition-all duration-300 shadow-sm hover:shadow">
            <Bell size={18} className="text-slate-600" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white animate-pulse-soft"></span>
          </button>
        </div>
      </div>
    </header>
  );
}
