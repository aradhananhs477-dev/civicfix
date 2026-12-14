import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { UploadCloud, ArrowLeft, X } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../../layouts/DashboardLayout';
import { LoadingSpinner } from '../../components/StateFeedback';
import api, { extractErrorMessage } from '../../services/api';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_PRIORITIES,
  BENGALURU_ZONES,
  resolveImageUrl,
} from '../../utils/constants';

const SubmitComplaint = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: COMPLAINT_CATEGORIES[0],
    description: '',
    location: '',
    pincode: '',
    priority: 'Medium',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    const loadComplaint = async () => {
      try {
        const { data } = await api.get(`/complaints/${id}`);
        const c = data.complaint;
        if (c.status !== 'Pending') {
          toast.error('Only Pending complaints can be edited.');
          navigate('/citizen/complaints');
          return;
        }
        setForm({
          title: c.title,
          category: c.category,
          description: c.description,
          location: c.location,
          pincode: c.pincode,
          priority: c.priority,
        });
        if (c.image) {
          setImagePreview(resolveImageUrl(c.image));
        }
      } catch (err) {
        toast.error(extractErrorMessage(err));
        navigate('/citizen/complaints');
      } finally {
        setLoading(false);
      }
    };
    loadComplaint();
  }, [id, isEditing, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB.');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleZoneShortcut = (zone) => {
    setForm((prev) => ({
      ...prev,
      location: prev.location || `${zone.area}, Bengaluru`,
      pincode: zone.pincode,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5) {
      toast.error('Title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 15) {
      toast.error('Please provide at least 15 characters in the description.');
      return;
    }
    if (!/^[1-9][0-9]{5}$/.test(form.pincode.trim())) {
      toast.error('Please enter a valid 6-digit Bengaluru PIN code.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('category', form.category);
      payload.append('description', form.description.trim());
      payload.append('location', form.location.trim());
      payload.append('pincode', form.pincode.trim());
      payload.append('priority', form.priority);
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (isEditing) {
        await api.put(`/complaints/${id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Complaint updated successfully.');
      } else {
        const { data } = await api.post('/complaints', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(`Complaint ${data.complaint.complaintId} submitted!`);
      }
      navigate('/citizen/complaints');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title={isEditing ? 'Edit Pending Complaint' : 'Report a Civic Issue'}
      subtitle="Provide accurate Bengaluru location details and photo evidence for faster resolution"
    >
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      {loading ? (
        <LoadingSpinner label="Loading complaint details..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 max-w-3xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Complaint Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Deep pothole near Sony World Signal, Koramangala"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Category *
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Urgency / Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  {COMPLAINT_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">
                Quick-fill popular Bengaluru areas:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {BENGALURU_ZONES.slice(0, 8).map((zone) => (
                  <button
                    type="button"
                    key={zone.pincode}
                    onClick={() => handleZoneShortcut(zone)}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#2563EB] text-xs font-medium text-slate-700 transition"
                  >
                    {zone.area} ({zone.pincode})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Bengaluru Area / Street Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. 80 Feet Road, 4th Block Koramangala"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '') })}
                  placeholder="560034"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Detailed Description *
              </label>
              <textarea
                rows={4}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe the exact problem, severity, and how long it has persisted..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                Upload Photo Evidence (Optional, Max 5MB)
              </label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 cursor-pointer hover:border-[#2563EB] hover:bg-blue-50/40 transition">
                <UploadCloud className="w-7 h-7 text-[#2563EB] mb-2" />
                <span className="text-sm font-medium text-slate-700">
                  Click to upload JPEG, PNG, or WEBP image
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {imagePreview && (
                <div className="mt-3 relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 rounded-xl border border-slate-200 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/citizen/complaints')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-semibold transition shadow-sm disabled:opacity-60"
              >
                {submitting
                  ? 'Saving...'
                  : isEditing
                  ? 'Save Changes'
                  : 'Submit Complaint'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SubmitComplaint;

