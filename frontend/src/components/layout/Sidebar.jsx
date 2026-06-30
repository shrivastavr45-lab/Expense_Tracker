import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, PieChart, Target,
  RefreshCw, User, Shield, LogOut, TrendingUp, X
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/transactions', icon: ArrowLeftRight,  label: 'Transactions'},
  { to: '/budgets',      icon: Target,          label: 'Budgets'     },
  { to: '/analytics',    icon: PieChart,        label: 'Analytics'   },
  { to: '/recurring',    icon: RefreshCw,        label: 'Recurring'   },
  { to: '/profile',      icon: User,            label: 'Profile'     },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout, isAdmin } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/signin');
  };

  const LinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/30 translate-x-1'
        : 'text-slate-600 hover:bg-slate-100/50 hover:text-slate-900 hover:translate-x-1'
    }`;

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-full lg:h-[calc(100vh-1.5rem)] lg:my-3 lg:ml-3 w-64 glass-panel lg:rounded-2xl z-30 border border-white/50
        flex flex-col transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] shadow-glass
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-6 border-b border-white/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-primary-500 to-primary-400 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30">
              <TrendingUp size={18} className="text-white animate-float" />
            </div>
            <span className="font-heading font-bold text-slate-800 text-lg tracking-tight">ExpenseTrack</span>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 bg-white/50 hover:bg-white/80 rounded-xl transition-all">
            <X size={18} className="text-slate-500" />
          </button>
        </div>

        {/* User badge */}
        <div className="px-4 py-3.5 mx-3 mt-4 bg-white/50 backdrop-blur-md border border-white/50 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-primary-100 to-primary-200 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm shadow-inner border border-white">
              {user?.firstName?.[0] ?? user?.username?.[0] ?? '?'}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">
                {user?.firstName ? `${user.firstName} ${user.lastName ?? ''}`.trim() : user?.username}
              </p>
              <p className="text-xs text-slate-500 truncate font-medium">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} className={LinkClass} onClick={onClose}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}

          {isAdmin() && (
            <>
              <div className="pt-3 pb-1 px-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Admin</p>
              </div>
              <NavLink to="/admin/users" className={LinkClass} onClick={onClose}>
                <Shield size={17} />
                Manage Users
              </NavLink>
              <NavLink to="/admin/audit" className={LinkClass} onClick={onClose}>
                <ArrowLeftRight size={17} />
                Audit Logs
              </NavLink>
              <NavLink to="/admin/transactions" className={LinkClass} onClick={onClose}>
                <LayoutDashboard size={17} />
                All Transactions
              </NavLink>
            </>
          )}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
