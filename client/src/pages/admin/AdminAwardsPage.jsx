import { useEffect, useState, useCallback } from 'react';
import { Plus, Edit2, Power, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

const emptyForm = {
  title: '',
  description: '',
  category: '',
  minimumAge: 8,
  maximumAge: 65,
  eligibilityCriteria: '',
  isActive: true,
};

export default function AdminAwardsPage() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/awards?limit=100');
      setAwards(res.data.data.awards || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load awards.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAwards();
  }, [fetchAwards]);

  const openCreateModal = () => {
    setEditingAward(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (award) => {
    setEditingAward(award);
    setForm({
      title: award.title,
      description: award.description,
      category: award.category,
      minimumAge: award.minimumAge,
      maximumAge: award.maximumAge,
      eligibilityCriteria: award.eligibilityCriteria,
      isActive: award.isActive,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (Number(form.maximumAge) < Number(form.minimumAge)) {
      toast.error('Maximum age must be greater than or equal to minimum age.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        minimumAge: Number(form.minimumAge),
        maximumAge: Number(form.maximumAge),
      };
      if (editingAward) {
        await api.put(`/admin/awards/${editingAward._id}`, payload);
        toast.success('Award updated successfully.');
      } else {
        await api.post('/admin/awards', payload);
        toast.success('Award created successfully.');
      }
      setModalOpen(false);
      fetchAwards();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save award.'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (award) => {
    try {
      await api.patch(`/admin/awards/${award._id}/status`, {
        isActive: !award.isActive,
      });
      toast.success(
        `Award ${!award.isActive ? 'activated' : 'deactivated'} successfully.`
      );
      fetchAwards();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update award status.'));
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            Award Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, edit, and activate or deactivate award categories.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 transition"
        >
          <Plus className="h-4 w-4" />
          Create Award
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading awards..." />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Title</th>
                  <th className="py-3.5 px-6">Category</th>
                  <th className="py-3.5 px-6">Age Range</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {awards.map((award) => (
                  <tr key={award._id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6">
                      <p className="font-semibold text-navy-900">{award.title}</p>
                      <p className="text-xs text-slate-500 line-clamp-1 max-w-md">
                        {award.description}
                      </p>
                    </td>
                    <td className="py-4 px-6 text-slate-700">{award.category}</td>
                    <td className="py-4 px-6 text-slate-600">
                      {award.minimumAge} – {award.maximumAge} yrs
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={award.isActive ? 'Active' : 'Inactive'} />
                    </td>
                    <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(award)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleToggleStatus(award)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          award.isActive
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {award.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-bold text-navy-900">
                {editingAward ? 'Edit Award' : 'Create New Award'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Award Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <input
                  type="text"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g. Technology, Youth Innovation, Social Impact"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Minimum Age *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={form.minimumAge}
                    onChange={(e) => setForm({ ...form, minimumAge: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Maximum Age *
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    value={form.maximumAge}
                    onChange={(e) => setForm({ ...form, maximumAge: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Eligibility Criteria *
                </label>
                <textarea
                  rows="2"
                  value={form.eligibilityCriteria}
                  onChange={(e) =>
                    setForm({ ...form, eligibilityCriteria: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded border-slate-300"
                />
                Active (accepting nominations)
              </label>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Award'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
