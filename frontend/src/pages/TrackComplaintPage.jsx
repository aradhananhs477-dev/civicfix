import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Search, MapPin, Calendar, Shield, FileText } from 'lucide-react';
import Navbar from '../components/Navbar';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { StatusProgressStepper, StatusTimeline } from '../components/StatusTimeline';
import { LoadingSpinner } from '../components/StateFeedback';
import api, { extractErrorMessage } from '../services/api';
import { formatDateTime, resolveImageUrl } from '../utils/constants';

const TrackComplaintPage = () => {
  const { complaintId: paramId } = useParams();
  const navigate = useNavigate();
  const [queryId, setQueryId] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupComplaint = async (idToSearch) => {
    const clean = idToSearch.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setComplaint(null);
    try {
      const { data } = await api.get(`/complaints/track/${encodeURIComponent(clean)}`);
      setComplaint(data.complaint);
    } catch (err) {
      setError(extractErrorMessage(err, `No complaint found matching '${clean}'.`));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      lookupComplaint(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    navigate(`/track/${queryId.trim().toUpperCase()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172554]">
            Track Your Civic Complaint
          </h1>
          <p className="text-sm text-slate-600 mt-2">
            Enter your unique CivicFix Complaint ID (for example, <code className="font-mono bg-slate-200/70 px-1.5 py-0.5 rounded">CFX-2026-0001</code>) to inspect live progress.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm flex flex-col sm:flex-row gap-3 mb-8"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              placeholder="Enter Complaint ID (e.g. CFX-2026-0001)"
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#2563EB] text-sm uppercase font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-sm transition disabled:opacity-60"
          >
            {loading ? 'Searching...' : 'Track Status'}
          </button>
        </form>

        {loading && <LoadingSpinner label="Fetching complaint timeline..." />}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center text-sm text-red-700">
            {error}
          </div>
        )}

        {complaint && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#172554] text-white">
                    {complaint.complaintId}
                  </span>
                  <StatusBadge status={complaint.status} />
                  <PriorityBadge priority={complaint.priority} />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{complaint.title}</h2>
              </div>
            </div>

            <StatusProgressStepper currentStatus={complaint.status} />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
              <div className="flex items-start gap-2.5">
                <FileText className="w-4 h-4 text-[#2563EB] mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="font-medium text-slate-900">{complaint.category}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2563EB] mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Location & PIN</p>
                  <p className="font-medium text-slate-900">
                    {complaint.location} ({complaint.pincode})
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#2563EB] mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="font-medium text-slate-900">{formatDateTime(complaint.createdAt)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#2563EB] mt-0.5" />
                <div>
                  <p className="text-xs text-slate-500">Assigned Official</p>
                  <p className="font-medium text-slate-900">
                    {complaint.assignedTo
                      ? `${complaint.assignedTo.name} (${complaint.assignedTo.department || 'BBMP'})`
                      : 'Pending assignment'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-1">Description</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{complaint.description}</p>
            </div>

            {complaint.resolutionNotes && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <h3 className="text-sm font-semibold text-emerald-900 mb-1">Resolution Notes</h3>
                <p className="text-sm text-emerald-800">{complaint.resolutionNotes}</p>
              </div>
            )}

            {complaint.image && (
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-2">Evidence Photo</h3>
                <img
                  src={resolveImageUrl(complaint.image)}
                  alt={complaint.title}
                  className="rounded-xl border border-slate-200 max-h-72 object-contain bg-slate-100"
                />
              </div>
            )}

            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Status Timeline</h3>
              <StatusTimeline history={complaint.statusHistory} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TrackComplaintPage;

