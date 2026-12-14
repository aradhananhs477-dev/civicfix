import { CheckCircle2, Clock, UserCheck, Wrench, XCircle } from 'lucide-react';
import { formatDateTime } from '../utils/constants';

const STANDARD_STEPS = ['Pending', 'Assigned', 'In Progress', 'Resolved'];

const stepIcon = (status) => {
  switch (status) {
    case 'Pending':
      return Clock;
    case 'Assigned':
      return UserCheck;
    case 'In Progress':
      return Wrench;
    case 'Resolved':
      return CheckCircle2;
    case 'Rejected':
      return XCircle;
    default:
      return Clock;
  }
};

export const StatusProgressStepper = ({ currentStatus }) => {
  if (currentStatus === 'Rejected') {
    return (
      <div className="flex items-center gap-3 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
        <XCircle className="w-5 h-5 shrink-0" />
        <span>This complaint has been marked as Rejected. Check resolution notes below.</span>
      </div>
    );
  }

  const activeIdx = STANDARD_STEPS.indexOf(currentStatus);

  return (
    <div className="grid grid-cols-4 gap-2">
      {STANDARD_STEPS.map((step, idx) => {
        const completed = idx <= activeIdx;
        const Icon = stepIcon(step);
        return (
          <div key={step} className="flex flex-col items-center text-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                completed
                  ? 'bg-[#2563EB] border-[#2563EB] text-white'
                  : 'bg-white border-slate-300 text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span
              className={`mt-1.5 text-xs font-medium ${
                completed ? 'text-[#172554]' : 'text-slate-400'
              }`}
            >
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
};

export const StatusTimeline = ({ history = [] }) => {
  if (!history.length) {
    return <p className="text-sm text-slate-500">No status history recorded yet.</p>;
  }

  return (
    <ol className="relative border-l border-slate-200 ml-3 space-y-5">
      {history.map((entry, idx) => {
        const Icon = stepIcon(entry.status);
        const isLast = idx === history.length - 1;
        return (
          <li key={`${entry.status}-${idx}`} className="ml-6">
            <span
              className={`absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-white ${
                isLast ? 'bg-[#2563EB] text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </span>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">{entry.status}</span>
              <time className="text-xs text-slate-400">{formatDateTime(entry.timestamp)}</time>
            </div>
            {entry.note && <p className="text-sm text-slate-600 mt-1">{entry.note}</p>}
            <p className="text-xs text-slate-400 mt-0.5 capitalize">
              Updated by {entry.updatedByName || 'System'} ({entry.updatedByRole || 'system'})
            </p>
          </li>
        );
      })}
    </ol>
  );
};

