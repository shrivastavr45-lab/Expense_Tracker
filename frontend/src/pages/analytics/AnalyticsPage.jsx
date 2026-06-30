import { useEffect, useState } from 'react';
import { analyticsApi } from '../../api/analyticsApi';
import { useAuthStore } from '../../store/authStore';
import StatCard from '../../components/common/StatCard';
import Spinner from '../../components/common/Spinner';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';

const COLORS = ['#6366f1','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#8b5cf6','#f97316','#06b6d4'];

export default function AnalyticsPage() {
  const { user }   = useAuthStore();
  const [data, setData]     = useState(null);
  const [loading, setLoad]  = useState(true);
  const [range, setRange]   = useState('12months');
  const currency = user?.currency ?? 'USD';

  useEffect(() => {
    setLoad(true);
    const call = range === 'current'
      ? analyticsApi.getCurrentMonth()
      : analyticsApi.getLast12Months();
    call.then(r => setData(r.data)).finally(() => setLoad(false));
  }, [range]);

  if (loading) return <div className="flex justify-center py-32"><Spinner size="lg"/></div>;

  const monthly  = data?.monthlyData ?? [];
  const cats     = data?.categoryBreakdown ?? [];
  const chartData = monthly.map(m => ({
    name:     m.monthLabel,
    Income:   Number(m.income   ?? 0),
    Expenses: Number(m.expenses ?? 0),
    Net:      Number((m.income ?? 0)) - Number((m.expenses ?? 0)),
  }));

  return (
    <div className="space-y-6">
      {/* Range selector */}
      <div className="flex gap-2">
        {[['current','This Month'],['12months','Last 12 Months']].map(([v,l]) => (
          <button key={v} onClick={() => setRange(v)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              range === v ? 'bg-primary-500 text-white shadow-sm' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}>{l}</button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Income"   value={formatCurrency(data?.totalIncome ?? 0,   currency)} icon={TrendingUp}   color="green" />
        <StatCard title="Total Expenses" value={formatCurrency(data?.totalExpenses ?? 0, currency)} icon={TrendingDown} color="red"   />
        <StatCard title="Net Balance"    value={formatCurrency(data?.netBalance ?? 0,    currency)} icon={Wallet}
          color={(data?.netBalance ?? 0) >= 0 ? 'primary' : 'red'} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar */}
        <div className="lg:col-span-2 card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="name" tick={{fontSize:11,fill:'#9ca3af'}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:11,fill:'#9ca3af'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v=>formatCurrency(v,currency)} contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)'}}/>
              <Bar dataKey="Income"   fill="#22c55e" radius={[4,4,0,0]}/>
              <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Expense Breakdown</h3>
          {cats.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No expense data</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={cats} dataKey="amount" nameKey="category" cx="50%" cy="45%" outerRadius={80} innerRadius={48}>
                  {cats.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}
                </Pie>
                <Tooltip formatter={v=>formatCurrency(v,currency)} contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)'}}/>
                <Legend iconSize={8} iconType="circle" formatter={(v,e)=>`${v} ${formatPercent(e.payload.percentage)}`} wrapperStyle={{fontSize:11}}/>
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Net balance trend */}
      {chartData.length > 1 && (
        <div className="card p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Net Balance Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="name" tick={{fontSize:11,fill:'#9ca3af'}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fontSize:11,fill:'#9ca3af'}} tickLine={false} axisLine={false} tickFormatter={v=>`$${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v=>formatCurrency(v,currency)} contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 20px rgba(0,0,0,0.1)'}}/>
              <Line type="monotone" dataKey="Net" stroke="#6366f1" strokeWidth={2.5} dot={{fill:'#6366f1',r:4}} activeDot={{r:6}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Category table */}
      {cats.length > 0 && (
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800">Expense Categories</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {cats.map((c, i) => (
              <div key={c.category} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/50">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }}/>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{c.category}</p>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${c.percentage}%`, backgroundColor: COLORS[i % COLORS.length] }}/>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(c.amount, currency)}</p>
                  <p className="text-xs text-gray-400">{formatPercent(c.percentage)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
