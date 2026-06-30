import { useEffect, useState } from 'react';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import { useBudgets } from '../../hooks/useBudgets';
import { useCategories } from '../../hooks/useCategories';
import { useAuthStore } from '../../store/authStore';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { budgetApi } from '../../api/budgetApi';
import toast from 'react-hot-toast';

const EMPTY = { categoryId:'', limitAmount:'', period:'MONTHLY', startDate:'', endDate:'', alertThreshold:80 };

export default function BudgetsPage() {
  const { user } = useAuthStore();
  const { budgets, loading, fetchBudgets, deleteBudget } = useBudgets();
  const { expenseCategories } = useCategories();
  const [modal, setModal]     = useState(false);
  const [form, setForm]       = useState(EMPTY);
  const [saving, setSaving]   = useState(false);
  const [delId, setDelId]     = useState(null);
  const currency = user?.currency ?? 'USD';

  useEffect(() => { fetchBudgets(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.categoryId || !form.limitAmount || !form.startDate || !form.endDate) {
      toast.error('Fill all required fields'); return;
    }
    setSaving(true);
    try {
      await budgetApi.create(form);
      toast.success('Budget created');
      setModal(false);
      fetchBudgets();
    } catch (err) { toast.error(err.response?.data?.message ?? 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await deleteBudget(delId); setDelId(null); fetchBudgets(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{budgets.length} active budgets</p>
        <Button onClick={() => { setForm(EMPTY); setModal(true); }}>
          <Plus size={16}/> New Budget
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg"/></div>
      ) : budgets.length === 0 ? (
        <EmptyState icon={Target} title="No budgets yet"
          description="Set monthly limits for your spending categories."
          action={<Button onClick={() => setModal(true)}><Plus size={15}/>Create Budget</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {budgets.map(b => <BudgetCard key={b.id} b={b} currency={currency} onDelete={setDelId} />)}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Create Budget">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Category" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
            <option value="">Select expense category…</option>
            {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Limit amount" type="number" step="0.01" placeholder="0.00"
              value={form.limitAmount} onChange={e => setForm(f => ({ ...f, limitAmount: e.target.value }))} />
            <Select label="Period" value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))}>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start date" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} />
            <Input label="End date"   type="date" value={form.endDate}   onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}   />
          </div>
          <Input label={`Alert threshold (${form.alertThreshold}%)`} type="range" min="50" max="100"
            value={form.alertThreshold} onChange={e => setForm(f => ({ ...f, alertThreshold: Number(e.target.value) }))} />
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" type="button" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={saving} className="flex-1 justify-center">Create Budget</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Delete Budget" size="sm">
        <p className="text-gray-600 text-sm mb-5">Delete this budget permanently?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDelId(null)} className="flex-1 justify-center">Cancel</Button>
          <Button variant="danger" onClick={handleDelete} className="flex-1 justify-center">Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function BudgetCard({ b, currency, onDelete }) {
  const pct   = Math.min(b.usagePercentage, 100);
  const color = pct >= 100 ? '#ef4444' : pct >= b.alertThreshold ? '#f97316' : '#22c55e';
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-gray-900">{b.categoryName}</p>
            {b.overBudget && <span className="inline-flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full"><AlertTriangle size={10}/>Over</span>}
          </div>
          <p className="text-xs text-gray-400 mt-0.5 capitalize">{b.period.toLowerCase()} · ends {formatDate(b.endDate)}</p>
        </div>
        <button onClick={() => onDelete(b.id)} className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors text-gray-400">
          <Trash2 size={14}/>
        </button>
      </div>
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1.5">
          <span className="text-gray-500">Spent</span>
          <span className="font-medium" style={{ color }}>{formatCurrency(b.spentAmount, currency)}</span>
        </div>
        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1.5">
          <span>{pct.toFixed(0)}% used</span>
          <span>of {formatCurrency(b.limitAmount, currency)}</span>
        </div>
      </div>
      <div className="pt-3 border-t border-gray-50">
        <div className="flex justify-between text-xs">
          <span className="text-gray-500">Remaining</span>
          <span className="font-semibold text-gray-800">{formatCurrency(b.remainingAmount, currency)}</span>
        </div>
      </div>
    </div>
  );
}

function Target({ size, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>;
}
