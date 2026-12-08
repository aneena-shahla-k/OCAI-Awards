import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, CheckCircle2, XCircle, X, FileCheck2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [awards, setAwards] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [awardFilter, setAwardFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedNomination, setSelectedNomination] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchNominations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '100' });
      if (search.trim()) params.append('search', search.trim());
      if (statusFilter) params.append('status', statusFilter);
      if (awardFilter) params.append('awardId', awardFilter);

      const res = await api.get(`/admin/nominations?${params.toString()}`);
      setNominations(res.data.data.nominations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load nominations.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, awardFilter]);

  useEffect(() => {
    const fetchAwards = async () => {
      try {
        const res = await api.get('/admin/awards?limit=100');
        setAwards(res.data.data.awards || []);
      } catch {
        // Non-critical filter list
      }
    };
    fetchAwards();
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchNominations, 250);
    return () => clearTimeout(timer);
  }, [fetchNominations]);

  const openDetails = (nom) => {
    setSelectedNomination(nom);
    setRemarks(nom.adminRemarks || '');
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedNomination) return;
    setUpdating(true);
    try {
      await api.patch(`/admin/nominations/${selectedNomination._id}/status`, {
        status: newStatus,
        adminRemarks: remarks,
      });
      toast.success(`Nomination marked as ${newStatus}.`);
      setSelectedNomination(null);
      fetchNominations();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update nomination status.'));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
          Nomination Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Review nominee submissions, add remarks, and accept or reject nominations.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, nominee name, or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
        <select
          value={awardFilter}
          onChange={(e) => setAwardFilter(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="">All Award Categories</option>
          {awards.map((a) => (
            <option key={a._id} value={a._id}>
              {a.title}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading nominations..." />
      ) : nominations.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No nominations found"
          description="No nominations match your current search or filter criteria."
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-6">Nomination ID</th>
                  <th className="py-3.5 px-6">Nominee</th>
                  <th className="py-3.5 px-6">Award</th>
                  <th className="py-3.5 px-6">Submitted By</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {nominations.map((nom) => (
                  <tr key={nom._id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-gold-600">
                      {nom.nominationId}
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-navy-900">{nom.nomineeName}</p>
                      <p className="text-xs text-slate-500">{nom.nomineeEmail}</p>
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      {nom.awardId?.title || 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      {nom.userId?.name || 'Unknown'}
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={nom.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => openDetails(nom)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-900 text-white text-xs font-semibold hover:bg-navy-800"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {selectedNomination && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <div>
                <span className="font-mono text-xs font-bold text-gold-600">
                  {selectedNomination.nominationId}
                </span>
                <h2 className="font-serif text-xl font-bold text-navy-900">
                  {selectedNomination.nomineeName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedNomination(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-5">
              <div>
                <p className="text-xs text-slate-500">Award Category</p>
                <p className="font-semibold text-navy-900">
                  {selectedNomination.awardId?.title}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Nomination Type</p>
                <p className="font-semibold text-navy-900">
                  {selectedNomination.nominationType}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="font-medium text-slate-800">
                  {selectedNomination.nomineeEmail}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Mobile</p>
                <p className="font-medium text-slate-800">
                  {selectedNomination.nomineeMobile}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Age</p>
                <p className="font-medium text-slate-800">
                  {selectedNomination.age} years
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Current Status</p>
                <StatusBadge status={selectedNomination.status} />
              </div>
              {selectedNomination.socialMediaUrl && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">Social Media / Portfolio</p>
                  <a
                    href={selectedNomination.socialMediaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {selectedNomination.socialMediaUrl}
                  </a>
                </div>
              )}
            </div>

            {selectedNomination.guardianName && (
              <div className="mb-5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm">
                <p className="text-xs font-bold text-amber-900 uppercase mb-1">
                  Parent / Legal Guardian
                </p>
                <p className="text-amber-900">
                  {selectedNomination.guardianName} — {selectedNomination.guardianContact}
                </p>
              </div>
            )}

            <div className="mb-5">
              <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                Biography / Introduction
              </p>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-700 leading-relaxed">
                {selectedNomination.biography}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Admin Remarks
              </label>
              <textarea
                rows="3"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add jury or administrative remarks..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusUpdate('Rejected')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60"
              >
                <XCircle className="h-4 w-4" />
                Reject
              </button>
              <button
                type="button"
                disabled={updating}
                onClick={() => handleStatusUpdate('Accepted')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                Accept Nomination
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
