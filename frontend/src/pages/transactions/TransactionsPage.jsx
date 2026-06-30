import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, Pencil, Trash2, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useTransactions } from '../../hooks/useTransactions';
import { useCategories } from '../../hooks/useCategories';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuthStore } from '../../store/authStore';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency, formatDate, formatDateInput } from '../../utils/formatters';
import toast from 'react-hot-toast';

const EMPTY_FORM = { amount: '', type: 'EXPENSE', categoryId: '', description: '', transactionDate: formatDateInput(new Date()), notes: '' };

export default function TransactionsPage() {
  const { user } = useAuthStore();
  const { transactions, pagination, loading, fetchTransactions, createTransaction, updateTransaction, deleteTransaction } = useTransactions();
  const { categories } = useCategories();

  // Filters
  const [search, setSearch]       = useState('');
  const [typeFilter, setType]     = useState('');
  const [catFilter, setCat]       = useState('');
  const [fromDate, setFrom]       = useState('');
  const [toDate, setTo]           = useState('');
  const [page, setPage]           = useState(0);
  const debouncedSearch           = useDebounce(search, 400);

  // Modal
  const [modalOpen, setModal]     = useState(false);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY_FORM);
  const [submitting, setSubmit]   = useState(false);
  const [deleteId, setDeleteId]   = useState(null);
  const [deleting, setDeleting]   = useState(false);

  const load = useCallback(() => {
    fetchTransactions({
      page, size: 20,
      search: debouncedSearch || undefined,
      type:   typeFilter || undefined,
      categoryId: catFilter || undefined,
      from: fromDate || undefined,
      to:   toDate   || undefined,
    });
  }, [page, debouncedSearch, typeFilter, catFilter, fromDate, toDate, fetchTransactions]);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit   = (tx) => {
    setEditing(tx);
    setForm({
      amount: tx.amount, type: tx.type, categoryId: tx.categoryId,
      description: tx.description, transactionDate: tx.transactionDate,
      notes: tx.notes ?? '',
    });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || !form.categoryId || !form.description) {
      toast.error('Fill all required fields'); return;
    }
    setSubmit(true);
    try {
      if (editing) { await updateTransaction(editing.id, form); }
      else         { await createTransaction(form); }
      setModal(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Failed to save');
    } finally { setSubmit(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTransaction(deleteId);
      setDeleteId(null);
      load();
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  const currency = user?.currency ?? 'USD';
  const filteredCats = categories.filter(c => !form.type || c.type === form.type);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{pagination.totalElements} transactions</p>
        </div>
        <Button onClick={openCreate}><Plus size={16} /> Add Transaction</Button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search transactions…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} />
          </div>
          <select className="input bg-white" value={typeFilter} onChange={e => { setType(e.target.value); setPage(0); }}>
            <option value="">All types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <select className="input bg-white" value={catFilter} onChange={e => { setCat(e.target.value); setPage(0); }}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex gap-2">
            <input className="input flex-1" type="date" value={fromDate} onChange={e => setFrom(e.target.value)} title="From" />
            <input className="input flex-1" type="date" value={toDate}   onChange={e => setTo(e.target.value)}   title="To" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : transactions.length === 0 ? (
          <EmptyState icon={ArrowLeftRight} title="No transactions found"
            description="Add your first transaction to get started."
            action={<Button onClick={openCreate}><Plus size={15}/>Add Transaction</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Date','Description','Category','Type','Amount','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(tx.transactionDate)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800 truncate max-w-[180px]">{tx.description}</p>
                      {tx.notes && <p className="text-xs text-gray-400 truncate max-w-[180px]">{tx.notes}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: tx.categoryColor }} />
                        <span className="text-gray-600">{tx.categoryName}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {tx.type === 'INCOME'
                        ? <span className="badge-income"><ArrowUpCircle size={11} className="mr-1"/>Income</span>
                        : <span className="badge-expense"><ArrowDownCircle size={11} className="mr-1"/>Expense</span>}
                    </td>
                    <td className="px-4 py-3 font-semibold whitespace-nowrap">
                      <span className={tx.type === 'INCOME' ? 'text-green-600' : 'text-red-500'}>
                        {tx.type === 'INCOME' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(tx)} className="p-1.5 hover:bg-primary-50 hover:text-primary-600 rounded-lg transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteId(tx.id)} className="p-1.5 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 pb-4">
          <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />
        </div>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} onClose={() => setModal(false)} title={editing ? 'Edit Transaction' : 'New Transaction'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Select label="Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value, categoryId: '' }))}>
              <option value="EXPENSE">Expense</option>
              <option value="INCOME">Income</option>
            </Select>
            <Input label="Amount" type="number" step="0.01" min="0.01" placeholder="0.00"
              value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
          </div>
          <Select label="Category" value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}>
            <option value="">Select category…</option>
            {filteredCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <Input label="Description" placeholder="What was this for?" value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <Input label="Date" type="date" value={form.transactionDate}
            onChange={e => setForm(f => ({ ...f, transactionDate: e.target.value }))} />
          <div>
            <label className="label">Notes (optional)</label>
            <textarea className="input resize-none" rows={2} placeholder="Additional notes…"
              value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setModal(false)} className="flex-1 justify-center">Cancel</Button>
            <Button type="submit" loading={submitting} className="flex-1 justify-center">
              {editing ? 'Update' : 'Add'} Transaction
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete Transaction" size="sm">
        <p className="text-gray-600 text-sm mb-5">This transaction will be permanently deleted. This cannot be undone.</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteId(null)} className="flex-1 justify-center">Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting} className="flex-1 justify-center">Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

function ArrowLeftRight({ size, className }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}><path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/></svg>;
}
