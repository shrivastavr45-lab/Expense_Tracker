import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const titles = {
  '/dashboard':          'Dashboard',
  '/transactions':       'Transactions',
  '/budgets':            'Budgets',
  '/analytics':          'Analytics',
  '/recurring':          'Recurring Expenses',
  '/profile':            'Profile',
  '/admin/users':        'Manage Users',
  '/admin/audit':        'Audit Logs',
  '/admin/transactions': 'All Transactions',
};

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const title = titles[pathname] ?? 'Expense Tracker';

  return (
    <div className="flex h-screen bg-transparent overflow-hidden animate-fade-in">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 lg:ml-2">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
