import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '../../api/adminApi';
import { useDebounce } from '../../hooks/useDebounce';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Search } from 'lucide-react';

export default function AdminTransactionsPage() {
  const [txs, setTxs]       = useState([]);
  const [total, setTotal]   = useState(0);
  const [pages, setPages]   = useState(0);
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [type, setType]     = useState('');
  const [loading, setLoad]  = useState(true);
  const debounced           = useDebounce(search, 400);

  const load = useCallback(() => {
    setLoad(true);
    adminApi.getTransactions({ page, size: 50, search: debounced||undefined, type: type||undefined })
      .then(r => { setTxs(r.data.content); setTotal(r.data.totalElements); setPages(r.data.totalPages); })
      .finally(() => setLoad(false));
  }, [page, debounced, type]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">{total} transactions platform-wide</p>
        <div className="flex gap-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input className="input pl-9 w-56" placeholder="Search description…"
              value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}/>
          </div>
          <select className="input bg-white" value={type} onChange={e => { setType(e.target.value); setPage(0); }}>
            <option value="">All types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg"/></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  {['Date','User','Description','Category','Type','Amount'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {txs.map(tx => (
                  <tr key={tx.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">{formatDate(tx.transactionDate)}</td>
                    <td className="px-4 py-3 text-gray-600 text-xs">—</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800 truncate max-w-[160px]">{tx.description}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tx.categoryColor }}/>
                        {tx.categoryName}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tx.type==='INCOME' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold whitespace-nowrap">
                      <span className={tx.type==='INCOME' ? 'text-green-600' : 'text-red-500'}>
                        {tx.type==='INCOME' ? '+' : '-'}{formatCurrency(tx.amount, 'USD')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 pb-4">
          <Pagination page={page} totalPages={pages} onPageChange={setPage}/>
        </div>
      </div>
    </div>
  );
}
