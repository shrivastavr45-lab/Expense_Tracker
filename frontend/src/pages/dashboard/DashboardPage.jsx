import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Wallet, Target, Plus, ArrowRight } from 'lucide-react';
import { analyticsApi } from '../../api/analyticsApi';
import { transactionApi } from '../../api/transactionApi';
import { budgetApi } from '../../api/budgetApi';
import { useAuthStore } from '../../store/authStore';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts';

export default function DashboardPage() {
  const { user }    = useAuthStore();
  const [summary,   setSummary]   = useState(null);
  const [recent,    setRecent]    = useState([]);
  const [budgets,   setBudgets]   = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      analyticsApi.getCurrentMonth(),
      transactionApi.getRecent(),
      budgetApi.getActive(),
    ]).then(([s, r, b]) => {
      setSummary(s.data);
      setRecent(r.data);
      setBudgets(b.data.slice(0, 4));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Spinner size="lg" />
    </div>
  );

  const chartData = summary?.monthlyData?.map(m => ({
    name:     m.monthLabel,
    Income:   Number(m.income   ?? 0),
    Expenses: Number(m.expenses ?? 0),
  })) ?? [];

  const currency = user?.currency ?? 'USD';

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Good {getGreeting()}, {user?.firstName ?? user?.username} 👋
          </h2>
          <p className="text-sm text-gray-500 mt-0.5">Here's your financial snapshot this month</p>
        </div>
        <Link to="/transactions" className="btn-primary text-sm">
          <Plus size={15} /> Add Transaction
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Income"
          value={formatCurrency(summary?.totalIncome ?? 0, currency)}
          icon={TrendingUp} color="green"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary?.totalExpenses ?? 0, currency)}
          icon={TrendingDown} color="red"
        />
        <StatCard
          title="Net Balance"
          value={formatCurrency(summary?.netBalance ?? 0, currency)}
          icon={Wallet}
          color={(summary?.netBalance ?? 0) >= 0 ? 'primary' : 'red'}
        />
        <StatCard
          title="Active Budgets"
          value={budgets.length}
          icon={Target} color="amber"
        />
      </div>

      {/* Chart + Recent */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Bar chart */}
        <div className="lg:col-span-3 card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Income vs Expenses</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                  tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => formatCurrency(v, currency)} contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="Income"   fill="#22c55e" radius={[4,4,0,0]} />
                <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              No data for this month yet
            </div>
          )}
        </div>

        {/* Recent transactions */}
        <div className="lg:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Recent Transactions</h3>
            <Link to="/transactions" className="text-xs text-primary-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="space-y-3">
            {recent.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-6">No transactions yet</p>
            )}
            {recent.map(tx => (
              <div key={tx.id} className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  style={{ backgroundColor: tx.categoryColor }}
                >
                  {tx.categoryName?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{tx.description}</p>
                  <p className="text-xs text-gray-400">{tx.categoryName} · {formatDate(tx.transactionDate)}</p>
                </div>
                <span className={`text-sm font-semibold flex-shrink-0 ${tx.type === 'INCOME' ? 'text-green-600' : 'text-red-500'}`}>
                  {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Budget Overview */}
      {budgets.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Budget Overview</h3>
            <Link to="/budgets" className="text-xs text-primary-600 hover:underline flex items-center gap-1">
              Manage <ArrowRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {budgets.map(b => (
              <BudgetMini key={b.id} budget={b} currency={currency} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BudgetMini({ budget: b, currency }) {
  const pct   = Math.min(b.usagePercentage, 100);
  const color = pct >= 100 ? '#ef4444' : pct >= 80 ? '#f97316' : '#22c55e';
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-sm font-medium text-gray-800">{b.categoryName}</p>
          <p className="text-xs text-gray-500">{formatCurrency(b.spentAmount, currency)} of {formatCurrency(b.limitAmount, currency)}</p>
        </div>
        <span className="text-xs font-semibold" style={{ color }}>{pct.toFixed(0)}%</span>
      </div>
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
