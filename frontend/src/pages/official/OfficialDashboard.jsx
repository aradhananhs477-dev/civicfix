import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  Eye,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { LoadingSpinner, EmptyState } from '../../components/StateFeedback';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate } from '../../utils/constants';

const OfficialDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalAssigned: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    resolvedTasks: 0,
  });
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get('/official/dashboard');
        setStats(data.stats || {});
        setRecentComplaints(data.recentComplaints || []);
      } catch {
        setRecentComplaints([]);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const criticalCount = recentComplaints.filter(
    (c) => c.priority === 'Critical' && c.status !== 'Resolved'
  ).length;

  return (
    <DashboardLayout
      title={`Official Desk — ${user?.name || ''}`}
      subtitle={`${user?.department || 'Municipal Engineering'}${
        user?.ward ? ` • ${user.ward}` : ''
      }`}
    >
      {criticalCount > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-red-800 text-sm font-medium">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <span>
              You have <strong>{criticalCount}</strong> active Critical-priority complaint(s)
              requiring immediate attention.
            </span>
          </div>
          <Link
            to="/official/complaints"
            className="text-xs font-bold text-red-700 hover:underline shrink-0"
          >
            View Tasks →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          {
            label: 'Total Assigned',
            value: stats.totalAssigned,
            icon: ClipboardList,
            color: 'bg-blue-50 text-[#172554]',
          },
          {
            label: 'Pending / Assigned',
            value: stats.pendingTasks,
            icon: Clock,
            color: 'bg-amber-50 text-amber-600',
          },
          {
            label: 'In Progress',
            value: stats.inProgressTasks,
            icon: Wrench,
            color: 'bg-indigo-50 text-indigo-600',
          },
          {
            label: 'Resolved Tasks',
            value: stats.resolvedTasks,
            icon: CheckCircle2,
            color: 'bg-emerald-50 text-emerald-600',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Assigned Complaints Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recently Assigned Complaints</h3>
            <p className="text-xs text-slate-500">
              Review priority levels and update field progress
            </p>
          </div>
          <Link
            to="/official/complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Manage All Tasks
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading assigned tasks..." />
        ) : recentComplaints.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ClipboardList}
              title="No assigned tasks yet"
              description="Complaints assigned to you by an administrator will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID</th>
                  <th className="px-5 py-3 font-semibold">Issue & Ward</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 font-semibold text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentComplaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#172554]">
                      {c.complaintId}
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <p className="font-semibold text-slate-900 truncate">{c.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {c.location} • {c.pincode}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{c.category}</td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(c.updatedAt)}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedComplaint(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#2563EB] hover:bg-blue-50 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />
    </DashboardLayout>
  );
};

export default OfficialDashboard;

