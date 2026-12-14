import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, Eye, Pencil, Trash2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/Badge';
import { LoadingSpinner, EmptyState } from '../../components/StateFeedback';
import ComplaintDetailModal from '../../components/ComplaintDetailModal';
import api, { extractErrorMessage } from '../../services/api';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUSES, formatDate } from '../../utils/constants';

const CitizenComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [sort, setSort] = useState('newest');
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '50', sort });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'All') params.set('category', category);
      if (status !== 'All') params.set('status', status);

      const { data } = await api.get(`/complaints?${params.toString()}`);
      setComplaints(data.complaints || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  const handleDelete = async (complaint) => {
    if (!window.confirm(`Withdraw complaint ${complaint.complaintId}? This cannot be undone.`)) {
      return;
    }
    try {
      await api.delete(`/complaints/${complaint._id}`);
      toast.success(`Complaint ${complaint.complaintId} withdrawn.`);
      fetchComplaints();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="My Complaints"
      subtitle="Search, filter, inspect timelines, and manage your pending submissions"
    >
      {/* Filters Toolbar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6 shadow-sm flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Complaint ID, title, or area..."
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
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority_desc">Highest Priority</option>
          <option value="priority_asc">Lowest Priority</option>
        </select>

        <Link
          to="/citizen/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          New Report
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading complaints..." />
      ) : complaints.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching complaints"
          description="Try clearing your search filters or report a new civic issue."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3 font-semibold">Complaint ID</th>
                  <th className="px-5 py-3 font-semibold">Issue & Location</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Priority</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {complaints.map((c) => {
                  const isPending = c.status === 'Pending';
                  return (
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
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedComplaint(c)}
                            title="View Details & Timeline"
                            className="p-1.5 rounded-lg text-[#2563EB] hover:bg-blue-50 transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {isPending && (
                            <>
                              <Link
                                to={`/citizen/edit/${c._id}`}
                                title="Edit Pending Complaint"
                                className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition"
                              >
                                <Pencil className="w-4 h-4" />
                              </Link>
                              <button
                                onClick={() => handleDelete(c)}
                                title="Delete Pending Complaint"
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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

export default CitizenComplaints;

