export const LoadingSpinner = ({ label = 'Loading data...' }) => (
  <div className="flex flex-col items-center justify-center py-14 text-slate-500">
    <div className="w-9 h-9 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-3" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center justify-center">
    {Icon && (
      <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-base font-semibold text-slate-900">{title}</h3>
    {description && <p className="text-sm text-slate-500 mt-1 max-w-md">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

