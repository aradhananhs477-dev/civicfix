import { X, MapPin, Calendar, User, Shield, FileText } from 'lucide-react';
import { StatusBadge, PriorityBadge } from './Badge';
import { StatusProgressStepper, StatusTimeline } from './StatusTimeline';
import { formatDateTime, resolveImageUrl } from '../utils/constants';

const ComplaintDetailModal = ({ complaint, onClose }) => {
  if (!complaint) return null;

  const imageUrl = resolveImageUrl(complaint.image);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-[#172554] text-white">
                {complaint.complaintId}
              </span>
              <StatusBadge status={complaint.status} />
              <PriorityBadge priority={complaint.priority} />
            </div>
            <h2 className="text-lg font-bold text-slate-900">{complaint.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <StatusProgressStepper currentStatus={complaint.status} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-sm">
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="font-medium text-slate-900">{complaint.category}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Bengaluru Location & PIN</p>
                <p className="font-medium text-slate-900">
                  {complaint.location} — {complaint.pincode}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Calendar className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Submitted On</p>
                <p className="font-medium text-slate-900">{formatDateTime(complaint.createdAt)}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-slate-500">Assigned Official</p>
                <p className="font-medium text-slate-900">
                  {complaint.assignedTo
                    ? `${complaint.assignedTo.name}${
                        complaint.assignedTo.department
                          ? ` (${complaint.assignedTo.department})`
                          : ''
                      }`
                    : 'Awaiting assignment'}
                </p>
              </div>
            </div>
            {complaint.citizen && (
              <div className="flex items-start gap-2.5 md:col-span-2">
                <User className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">Reported By</p>
                  <p className="font-medium text-slate-900">
                    {complaint.citizen.name}
                    {complaint.citizen.phone ? ` • ${complaint.citizen.phone}` : ''}
                    {complaint.citizen.email ? ` • ${complaint.citizen.email}` : ''}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-1.5">Issue Description</h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {complaint.description}
            </p>
          </div>

          {complaint.resolutionNotes && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <h3 className="text-sm font-semibold text-emerald-900 mb-1">
                Official Resolution / Progress Notes
              </h3>
              <p className="text-sm text-emerald-800">{complaint.resolutionNotes}</p>
            </div>
          )}

          {imageUrl && (
            <div>
              <h3 className="text-sm font-semibold text-slate-900 mb-2">Uploaded Evidence</h3>
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                <img
                  src={imageUrl}
                  alt={complaint.title}
                  className="w-full max-h-72 object-contain"
                />
              </div>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Status History Timeline</h3>
            <StatusTimeline history={complaint.statusHistory} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetailModal;

