import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Shield,
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  XCircle,
  Eye,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/StateFeedback';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import api from '../../services/api';
import { formatDate } from '../../utils/constants';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data);
      } catch {
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <DashboardLayout
        title="Admin Command Center"
        subtitle="Bengaluru civic platform telemetry, analytics, and operations"
      >
        <LoadingSpinner label="Loading platform analytics..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const categoryStats = data?.categoryStats || [];
  const monthlyStats = data?.monthlyStats || [];
  const recentComplaints = data?.recentComplaints || [];

  const kpis = [
    { label: 'Registered Citizens', value: stats.totalCitizens || 0, icon: Users, accent: 'bg-sky-50 text-sky-700' },
    { label: 'Active Officials', value: stats.totalOfficials || 0, icon: Shield, accent: 'bg-indigo-50 text-indigo-700' },
    { label: 'Total Complaints', value: stats.totalComplaints || 0, icon: FileText, accent: 'bg-blue-50 text-[#172554]' },
    { label: 'Pending Review', value: stats.pendingComplaints || 0, icon: Clock, accent: 'bg-amber-50 text-amber-600' },
    { label: 'In Progress', value: stats.inProgressComplaints || 0, icon: Wrench, accent: 'bg-violet-50 text-violet-600' },
    { label: 'Resolved', value: stats.resolvedComplaints || 0, icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Rejected', value: stats.rejectedComplaints || 0, icon: XCircle, accent: 'bg-red-50 text-red-600' },
    { label: 'Resolution Rate', value: `${stats.resolutionRate || 0}%`, icon: CheckCircle2, accent: 'bg-teal-50 text-teal-700' },
  ];

  return (
    <DashboardLayout
      title="Admin Command Center"
      subtitle="Platform KPIs, category distribution, monthly resolution trends, and recent reports"
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{item.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.accent}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Category-wise Complaints</h3>
            <p className="text-xs text-slate-500">Volume across Bengaluru civic departments</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStats} margin={{ top: 5, right: 10, left: -15, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" name="Complaints" fill="#2563EB" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="mb-4">
            <h3 className="text-base font-bold text-slate-900">Monthly Complaint Resolution</h3>
            <p className="text-xs text-slate-500">Submitted vs. resolved complaints over time</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyStats} margin={{ top: 5, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Submitted"
                  stroke="#172554"
                  fill="#93c5fd"
                  fillOpacity={0.35}
                />
                <Area
                  type="monotone"
                  dataKey="resolved"
                  name="Resolved"
                  stroke="#10b981"
                  fill="#6ee7b7"
                  fillOpacity={0.4}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Complaints Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Complaints</h3>
            <p className="text-xs text-slate-500">Latest civic grievances requiring triage or monitoring</p>
          </div>
          <Link
            to="/admin/complaints"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Open Assignment Console
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3 font-semibold">ID</th>
                <th className="px-5 py-3 font-semibold">Issue & Area</th>
                <th className="px-5 py-3 font-semibold">Citizen</th>
                <th className="px-5 py-3 font-semibold">Assigned To</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold text-right">Details</th>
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
                  <td className="px-5 py-3.5 text-xs text-slate-700">{c.citizen?.name || '—'}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {c.assignedTo?.name || (
                      <span className="text-amber-600 font-medium">Unassigned</span>
                    )}
                  </td>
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#2563EB] hover:bg-blue-50"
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
      </div>

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />
    </DashboardLayout>
  );
};

export default AdminDashboard;

