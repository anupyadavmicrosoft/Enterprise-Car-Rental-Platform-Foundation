import React, { useEffect, useState } from 'react';
import { auditService } from '../../services/audit.service';
import { AuditLog } from '../../types/admin';

export const AdminAuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [resourceFilter, setResourceFilter] = useState('ALL');

  const loadLogs = async () => {
    setLoading(true);
    try {
      const res = await auditService.searchLogs({
        query: searchQuery,
        action: actionFilter,
        resource: resourceFilter,
        limit: 100,
      });
      setLogs(res.logs);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [searchQuery, actionFilter, resourceFilter]);

  const exportCSV = () => {
    const headers = ['Timestamp', 'User', 'Role', 'Action', 'Resource', 'Entity ID', 'IP Address', 'Status'];
    const rows = logs.map((l) => [
      l.timestamp,
      l.userName || l.userId || 'Anonymous',
      l.userRole || 'N/A',
      l.action,
      l.resource,
      l.entityId || 'N/A',
      l.ipAddress || 'N/A',
      l.status,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `security_audit_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-blue-600">Security & Compliance</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">Security Audit Logs</h1>
          <p className="text-xs text-slate-500 mt-1">
            Tamper-proof system audit log tracking all administrative logins, vehicle CRUD, reservation approvals, and setting changes.
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-300 transition-all cursor-pointer"
        >
          📥 Export Audit CSV
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <input
          type="text"
          placeholder="Search action, user, IP address..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full md:w-80 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5"
        />

        <div className="flex gap-3">
          <select
            value={resourceFilter}
            onChange={(e) => setResourceFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700"
          >
            <option value="ALL">All Resources</option>
            <option value="AUTH">AUTH</option>
            <option value="VEHICLE">VEHICLE</option>
            <option value="BOOKING">BOOKING</option>
            <option value="USER">USER</option>
            <option value="DRIVER_LICENSE">DRIVER_LICENSE</option>
            <option value="SETTINGS">SETTINGS</option>
          </select>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">Loading security audit records...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs font-bold">No audit logs found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-black tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator / User</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Resource</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">{new Date(l.timestamp).toLocaleString()}</td>
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900">
                      <div>{l.userName || l.userId}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{l.userRole || 'USER'}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-blue-700">{l.action}</td>
                    <td className="py-3.5 px-4 text-slate-700">{l.resource}</td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">{l.ipAddress || '127.0.0.1'}</td>
                    <td className="py-3.5 px-4 font-sans">
                      <span className="px-2 py-0.5 rounded font-black text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
