import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '../../api/adminApi';
import Pagination from '../../components/common/Pagination';
import Spinner from '../../components/common/Spinner';
import { formatDate } from '../../utils/formatters';
import { format } from 'date-fns';

const ACTION_COLORS = {
  CREATE:'bg-green-100 text-green-700', UPDATE:'bg-blue-100 text-blue-700',
  DELETE:'bg-red-100 text-red-700', LOGIN:'bg-purple-100 text-purple-700',
  SIGNUP:'bg-indigo-100 text-indigo-700', EMAIL_VERIFIED:'bg-teal-100 text-teal-700',
  PASSWORD_RESET:'bg-amber-100 text-amber-700', LOGOUT:'bg-gray-100 text-gray-600',
};

export default function AdminAuditPage() {
  const [logs, setLogs]     = useState([]);
  const [total, setTotal]   = useState(0);
  const [pages, setPages]   = useState(0);
  const [page, setPage]     = useState(0);
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [loading, setLoad]  = useState(true);

  const load = useCallback(() => {
    setLoad(true);
    adminApi.getAuditLogs({ page, size: 50, action: action||undefined, entityType: entity||undefined })
      .then(r => { setLogs(r.data.content); setTotal(r.data.totalElements); setPages(r.data.totalPages); })
      .finally(() => setLoad(false));
  }, [page, action, entity]);

  useEffect(() => { load(); }, [load]);

  const actions = ['CREATE','UPDATE','DELETE','LOGIN','LOGOUT','SIGNUP','EMAIL_VERIFIED','PASSWORD_RESET'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500">{total} audit entries</p>
        <div className="flex gap-3">
          <select className="input bg-white w-44" value={action} onChange={e => { setAction(e.target.value); setPage(0); }}>
            <option value="">All actions</option>
            {actions.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          <select className="input bg-white w-44" value={entity} onChange={e => { setEntity(e.target.value); setPage(0); }}>
            <option value="">All entities</option>
            {['USER','TRANSACTION','BUDGET','RECURRING_EXPENSE'].map(e => <option key={e} value={e}>{e}</option>)}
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
                  {['Time','User','Action','Entity','IP Address'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-xs">
                      {log.createdAt ? format(new Date(log.createdAt), 'MMM d, HH:mm') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-800">{log.userEmail ?? '—'}</p>
                      {log.userId && <p className="text-xs text-gray-400">ID: {log.userId}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${ACTION_COLORS[log.action] ?? 'bg-gray-100 text-gray-600'}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {log.entityType && (
                        <div>
                          <span className="text-gray-700">{log.entityType}</span>
                          {log.entityId && <span className="text-gray-400 ml-1">#{log.entityId}</span>}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 font-mono text-xs">{log.ipAddress ?? '—'}</td>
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
