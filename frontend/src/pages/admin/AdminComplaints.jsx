import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, UserPlus, Trash2, FileText, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { LoadingSpinner, EmptyState } from '../../components/StateFeedback';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import api, { extractErrorMessage } from '../../services/api';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
  formatDate,
} from '../../utils/constants';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [assignModal, setAssignModal] = useState(null);
  const [selectedOfficialId, setSelectedOfficialId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '60' });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (status !== 'All') params.set('status', status);
      if (priorityFilter !== 'All') params.set('priority', priorityFilter);

      const [compRes, offRes] = await Promise.all([
        api.get(`/admin/complaints?${params.toString()}`),
        api.get('/admin/users?role=official&limit=100'),
      ]);

      setComplaints(compRes.data.complaints || []);
      setOfficials(offRes.data.users || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, category, status, priorityFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openAssignModal = (complaint) => {
    setAssignModal(complaint);
    setSelectedOfficialId(complaint.assignedTo?._id || officials[0]?._id || '');
    setAssignNote('');
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOfficialId) {
      toast.error('Please select an official.');
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/admin/complaints/${assignModal._id}/assign`, {
        officialId: selectedOfficialId,
        note: assignNote.trim() || undefined,
      });
      toast.success(`Complaint ${assignModal.complaintId} assigned.`);
      setAssignModal(null);
      fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handlePriorityChange = async (id, priority) => {
    try {
      await api.patch(`/admin/complaints/${id}/priority`, { priority });
      toast.success(`Priority updated to ${priority}.`);
      fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/admin/complaints/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus}.`);
      fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async (complaint) => {
    if (
      !window.confirm(
        `Delete complaint ${complaint.complaintId} permanently? This action removes inappropriate or invalid submissions.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/complaints/${complaint._id}`);
      toast.success(`Deleted ${complaint.complaintId}.`);
      fetchData();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Complaint Management Console"
      subtitle="Assign civic officials, adjust priority levels, update status, and moderate reports"
    >
      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, title, PIN..."
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="All">All Categories</option>
          {COMPLAINT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="All">All Statuses</option>
          {COMPLAINT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="All">All Priorities</option>
          {COMPLAINT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading all complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No complaints match your filters"
          description="Adjust search or filter dropdowns to view complaints."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Issue & Location</th>
                  <th className="px-4 py-3 font-semibold">Assigned Official</th>
                  <th className="px-4 py-3 font-semibold">Priority</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#172554]">
                      {c.complaintId}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-semibold text-slate-900 truncate">{c.title}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {c.category} • {c.location} ({c.pincode})
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {c.assignedTo ? (
                        <div>
                          <p className="font-semibold text-slate-900">{c.assignedTo.name}</p>
                          <p className="text-slate-500">{c.assignedTo.department}</p>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-medium">
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={c.priority}
                        onChange={(e) => handlePriorityChange(c._id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-medium bg-white"
                      >
                        {COMPLAINT_PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={c.status}
                        onChange={(e) => handleStatusChange(c._id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-medium bg-white"
                      >
                        {COMPLAINT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedComplaint(c)}
                          title="Inspect Details"
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openAssignModal(c)}
                          title="Assign Official"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Assign
                        </button>
                        <button
                          onClick={() => handleDelete(c)}
                          title="Delete Complaint"
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Assign Official Modal */}
      {assignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <p className="text-xs font-mono font-bold text-[#2563EB]">
                  {assignModal.complaintId}
                </p>
                <h3 className="text-base font-bold text-slate-900">Assign Civic Official</h3>
              </div>
              <button
                onClick={() => setAssignModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignSubmit} className="p-6 space-y-4">
              <div className="text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
                <p className="font-semibold text-slate-900">{assignModal.title}</p>
                <p className="text-slate-500 mt-0.5">
                  {assignModal.location} ({assignModal.pincode})
                </p>
                <div className="flex gap-2 mt-2">
                  <StatusBadge status={assignModal.status} />
                  <PriorityBadge priority={assignModal.priority} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Select Official
                </label>
                <select
                  value={selectedOfficialId}
                  onChange={(e) => setSelectedOfficialId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="">-- Choose an official --</option>
                  {officials.map((off) => (
                    <option key={off._id} value={off._id}>
                      {off.name} ({off.department || 'BBMP'} — {off.ward || 'Bengaluru'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Assignment Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="Add inspection priority or dispatch notes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#172554] hover:bg-blue-900 text-white text-sm font-semibold transition disabled:opacity-60"
                >
                  {saving ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ComplaintDetailModal
        complaint={selectedComplaint}
        onClose={() => setSelectedComplaint(null)}
      />
    </DashboardLayout>
  );
};

export default AdminComplaints;

