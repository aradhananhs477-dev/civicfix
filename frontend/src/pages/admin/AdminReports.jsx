import { useEffect, useState } from 'react';
import { Download, Activity, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/StateFeedback';
import api, { extractErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/constants';

const AdminReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch (err) {
        toast.error(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadReports();
  }, []);

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/admin/complaints?limit=100');
      const rows = res.data.complaints || [];
      const header = ['ComplaintID', 'Title', 'Category', 'Location', 'Pincode', 'Priority', 'Status', 'CreatedAt'];
      const csvLines = [
        header.join(','),
        ...rows.map((r) =>
          [
            r.complaintId,
            `"${(r.title || '').replace(/"/g, '""')}"`,
            `"${r.category}"`,
            `"${(r.location || '').replace(/"/g, '""')}"`,
            r.pincode,
            r.priority,
            r.status,
            r.createdAt,
          ].join(',')
        ),
      ];

      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `civicfix-bengaluru-report-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV report downloaded.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        title="System Activity & Reports"
        subtitle="Audit logs, category breakdown, and exportable civic resolution reports"
      >
        <LoadingSpinner label="Generating summary report..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const categoryStats = data?.categoryStats || [];
  const recentActivity = data?.recentActivity || [];

  return (
    <DashboardLayout
      title="System Activity & Reports"
      subtitle="Audit logs, category breakdown, and exportable civic resolution reports"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>
            Overall Resolution Rate: <strong>{stats.resolutionRate || 0}%</strong> across{' '}
            <strong>{stats.totalComplaints || 0}</strong> complaints
          </span>
        </div>
        <button
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#172554] hover:bg-blue-900 text-white text-sm font-semibold transition shadow-sm"
        >
          <Download className="w-4 h-4" />
          Export Complaints CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Report Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Category Summary</h3>
            <p className="text-xs text-slate-500">Complaints grouped by municipal category</p>
          </div>
          <div className="divide-y divide-slate-100">
            {categoryStats.map((cat) => (
              <div key={cat.category} className="px-6 py-3 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{cat.category}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#172554] font-bold text-xs">
                  {cat.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* System Activity Feed */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#2563EB]" />
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent System Activity</h3>
              <p className="text-xs text-slate-500">Latest status transitions and assignments</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {recentActivity.length === 0 ? (
              <p className="p-6 text-sm text-slate-500">No recent activity recorded.</p>
            ) : (
              recentActivity.map((act, i) => (
                <div key={`${act.complaintId}-${i}`} className="p-4 sm:px-6 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#172554]">
                      {act.complaintId}
                    </span>
                    <StatusBadge status={act.status} />
                  </div>
                  <p className="text-sm font-medium text-slate-900">{act.title}</p>
                  <p className="text-xs text-slate-600">{act.note}</p>
                  <p className="text-[11px] text-slate-400">
                    By {act.actor} • {formatDateTime(act.timestamp)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminReports;

