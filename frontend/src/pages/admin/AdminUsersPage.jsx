import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '../../api/adminApi';
import { useDebounce } from '../../hooks/useDebounce';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';
import { formatDate } from '../../utils/formatters';
import { Search, UserCheck, UserX, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminUsersPage() {
  const [users, setUsers]   = useState([]);
  const [total, setTotal]   = useState(0);
  const [pages, setPages]   = useState(0);
  const [page, setPage]     = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoad]  = useState(true);
  const debounced           = useDebounce(search, 400);

  const load = useCallback(() => {
    setLoad(true);
    adminApi.getUsers({ page, size: 20, search: debounced || undefined })
      .then(r => { setUsers(r.data.content); setTotal(r.data.totalElements); setPages(r.data.totalPages); })
      .finally(() => setLoad(false));
  }, [page, debounced]);

  useEffect(() => { load(); }, [load]);

  const handleToggle = async (id, enabled) => {
    try {
      await adminApi.toggleUser(id);
      toast.success(enabled ? 'User disabled' : 'User enabled');
      load();
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{total} users total</p>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
          <input className="input pl-9 w-64" placeholder="Search users…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(0); }}/>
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
                  {['User','Email','Roles','Status','Joined','Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                          {u.firstName?.[0] ?? u.username?.[0] ?? '?'}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{u.firstName ?? ''} {u.lastName ?? ''}</p>
                          <p className="text-xs text-gray-400">@{u.username}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {u.roles?.map(r => (
                          <span key={r} className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${
                            r.includes('ADMIN') ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {r.includes('ADMIN') && <Shield size={10}/>}
                            {r.replace('ROLE_','').toLowerCase()}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${
                        u.enabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {u.enabled ? <UserCheck size={11}/> : <UserX size={11}/>}
                        {u.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggle(u.id, u.enabled)}
                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${
                          u.enabled
                            ? 'text-red-600 hover:bg-red-50'
                            : 'text-green-600 hover:bg-green-50'
                        }`}
                      >
                        {u.enabled ? 'Disable' : 'Enable'}
                      </button>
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
