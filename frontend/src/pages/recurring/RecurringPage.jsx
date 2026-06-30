import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, PauseCircle, PlayCircle } from 'lucide-react';
import { recurringApi } from '../../api/recurringApi';
import { useCategories } from '../../hooks/useCategories';
import { useAuthStore } from '../../store/authStore';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const EMPTY = { categoryId:'', amount:'', description:'', intervalType:'MONTHLY', startDate:'', endDate:'', notes:'' };

export default function RecurringPage() {
  const { user } = useAuthStore();
  const { expenseCategories } = useCategories();
  const [items, setItems]   = useState([]);
  const [loading, setLoad]  = useState(true);
  const [modal, setModal]   = useState(false);
  const [editing, setEdit]  = useState(null);
  const [form, setForm]     = useState(EMPTY);
  const [saving, setSave]   = useState(false);
  const [delId, setDelId]   = useState(null);
  const currency = user?.currency ?? 'USD';

  const load = () => {
    recurringApi.getAll().then(r => setItems(r.data)).finally(() => setLoad(false));
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEdit(null); setForm(EMPTY); setModal(true); };
  const openEdit   = (item) => {
    setEdit(item);
    setForm({ categoryId: item.categoryId, amount: item.amount, description: item.description,
      intervalType: item.intervalType, startDate: item.nextDueDate, endDate: item.endDate ?? '', notes: item.notes ?? '' });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.categoryId || !form.amount || !form.description || !form.startDate) {
      toast.error('Fill all required fields'); return;
    }
    setSave(true);
    try {
      editing ? await recurringApi.update(editing.id, form) : await recurringApi.create(form);
      toast.success(editing ? 'Updated' : 'Recurring expense created');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message ?? 'Failed'); }
    finally { setSave(false); }
  };

  const handleToggle = async (id) => {
    try { await recurringApi.toggle(id); load(); toast.success('Status updated'); }
    catch { toast.error('Failed'); }
  };

  const handleDelete = async () => {
    try { await recurringApi.delete(delId); setDelId(null); load(); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-500">{items.length} recurring expenses</p>
        <Button onClick={openCreate}><Plus size={16}/>New Recurring</Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg"/></div>
      ) : items.length === 0 ? (
        <EmptyState icon={RefreshIcon} title="No recurring expenses"
          description="Set up expenses that auto-post on a schedule."
          action={<Button onClick={openCreate}><Plus size={15}/>Add Recurring</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className={`card p-5 ${!item.active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{item.description}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.categoryName}</p>
                </div>
                <span className={`ml-2 flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                  item.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                }`}>{item.active ? 'Active' : 'Paused'}</span>
              </div>
              <div className="mb-4">
                <p className="text-xl font-bold text-gray-900">{formatCurrency(item.amount, currency)}</p>
                <p className="text-xs text-gray-500 mt-0.5 capitalize">
                  Every {item.intervalType.toLowerCase()} · next {formatDate(item.nextDueDate)}
                </p>
                {item.endDate && <p className="text-xs text-gray-400 mt-0.5">Ends {formatDate(item.endDate)}</p>}
              </div>
              <div className="flex gap-2 pt-3 border-t border-gray-50">
                <button onClick={() => handleToggle(item.id)} className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-600">
                  {item.active ? <><PauseCircle size={13}/>Pause</> : <><PlayCircle size={13}/>Resume</>}
                </button>
                <button onClick={() => openEdit(item)} className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-lg hover:bg-primary-50 hover:text-primary-600 transition-colors text-gray-600">
                  <Pencil size={13}/>Edit
                </button>
                <button onClick={() => setDelId(item.id)} className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors text-gray-600">
                  <Trash2 size={13}/>Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Edit Recurring' : 'New Recurring Expense'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Category" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
            <option value="">Select category…</option>
            {expenseCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Amount" type="number" step="0.01" value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
            <Select label="Interval" value={form.intervalType} onChange={e => setForm(f => ({ ...f, intervalType: e.target.value }))}>
              <option value="DAILY">Daily</option>
              <option value="WEEKLY">Weekly</option>
              <option value="MONTHLY">Monthly</option>
            </Select>
          </div>
          <Input label="Description" placeholder="What is this for?" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start date" type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}/>
            <Input label="End date (optional)" type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}/>
          </div>
          <div className="flex gap-3 pt-1">
            <Button variant="secondary" type="button" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={saving} className="flex-1 justify-center">{editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!delId} onClose={() => setDelId(null)} title="Delete Recurring" size="sm">
        <p className="text-gray-600 text-sm mb-5">This recurring expense will be deleted permanently.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDelId(null)} className="flex-1 justify-center">Cancel</Button>
          <Button variant="danger" onClick={handleDelete} className="flex-1 justify-center">Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function RefreshIcon({ size, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>;
}
