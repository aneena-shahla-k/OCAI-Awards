import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

export default function MyNominationsPage() {
  const [nominations, setNominations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchNominations = useCallback(async () => {
    setLoading(true);
    try {
      const params = statusFilter ? `?status=${statusFilter}` : '';
      const res = await api.get(`/nominations/me${params}`);
      setNominations(res.data.data.nominations || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch your nominations.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchNominations();
  }, [fetchNominations]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
              Submission History
            </span>
            <h1 className="mt-1 font-serif text-3xl font-bold text-navy-900">
              My Nominations
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Rejected">Rejected</option>
            </select>
            <Link
              to="/nominate"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
            >
              <PlusCircle className="h-4 w-4" />
              New Nomination
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your nominations..." />
        ) : nominations.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No nominations found"
            description="You haven't submitted any nominations matching this filter yet."
            action={
              <Link
                to="/nominate"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
              >
                Submit a Nomination
              </Link>
            }
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3.5 px-6">Nomination ID</th>
                    <th className="py-3.5 px-6">Award Title</th>
                    <th className="py-3.5 px-6">Nominee Name</th>
                    <th className="py-3.5 px-6">Submission Date</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Admin Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {nominations.map((nom) => (
                    <tr key={nom._id} className="hover:bg-slate-50/60">
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-gold-600">
                        {nom.nominationId}
                      </td>
                      <td className="py-4 px-6 font-medium text-navy-900">
                        {nom.awardId?.title || 'N/A'}
                      </td>
                      <td className="py-4 px-6 text-slate-700">{nom.nomineeName}</td>
                      <td className="py-4 px-6 text-slate-500">
                        {new Date(nom.submittedAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <StatusBadge status={nom.status} />
                      </td>
                      <td className="py-4 px-6 text-slate-500 max-w-xs">
                        {nom.adminRemarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
