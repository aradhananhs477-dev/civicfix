import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  Eye,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { LoadingSpinner, EmptyState } from '../../components/StateFeedback';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatDate } from '../../utils/constants';

const CitizenDashboard = () => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const { data } = await api.get('/complaints?limit=50&sort=newest');
        setComplaints(data.complaints || []);
      } catch {
        setComplaints([]);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaints();
  }, []);

  const total = complaints.length;
  const pending = complaints.filter((c) => c.status === 'Pending' || c.status === 'Assigned').length;
  const inProgress = complaints.filter((c) => c.status === 'In Progress').length;
  const resolved = complaints.filter((c) => c.status === 'Resolved').length;

  const recent = complaints.slice(0, 6);

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Citizen'}`}
      subtitle="Track your Bengaluru civic complaints and report new neighbourhood issues"
    >
      {/* Top Action Banner */}
      <div className="bg-gradient-to-r from-[#172554] to-[#2563EB] rounded-2xl p-6 text-white mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div>
          <h2 className="text-lg font-bold">Spot an issue in your Bengaluru ward?</h2>
          <p className="text-sm text-blue-100 mt-1">
            Submit photos, PIN code, and location details so municipal officials can resolve it fast.
          </p>
        </div>
        <Link
          to="/citizen/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#172554] font-bold text-sm hover:bg-blue-50 transition shrink-0 shadow"
        >
          <PlusCircle className="w-4 h-4" />
          Quick Report Issue
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Complaints', value: total, icon: FileText, color: 'bg-blue-50 text-[#172554]' },
          { label: 'Pending / Assigned', value: pending, icon: Clock, color: 'bg-amber-50 text-amber-600' },
          { label: 'In Progress', value: inProgress, icon: Wrench, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Resolved', value: resolved, icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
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

      {/* Recent Complaints Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Complaints</h3>
            <p className="text-xs text-slate-500">Your latest submissions and live status updates</p>
          </div>
          <Link
            to="/citizen/complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            View All
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading your complaints..." />
        ) : recent.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FileText}
              title="No complaints submitted yet"
              description="Report your first civic issue in Bengaluru to start tracking resolution progress."
              action={
                <Link
                  to="/citizen/new"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700"
                >
                  <PlusCircle className="w-4 h-4" />
                  Report an Issue
                </Link>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID</th>
                  <th className="px-5 py-3 font-semibold">Title & Area</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Submitted</th>
                  <th className="px-5 py-3 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[#172554]">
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
                    <td className="px-5 py-3.5 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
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

export default CitizenDashboard;

