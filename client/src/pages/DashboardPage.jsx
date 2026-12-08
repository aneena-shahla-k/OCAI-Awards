import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  PlusCircle,
  ArrowRight,
  Award,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

export default function DashboardPage() {
  const { user } = useAuth();
  const [nominations, setNominations] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    remainingQuota: 2,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/nominations/me?limit=5');
        setNominations(res.data.data.nominations || []);
        setSummary(res.data.data.summary);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: 'Total Nominations',
      value: summary.total,
      icon: FileText,
      color: 'bg-navy-900 text-white',
    },
    {
      label: 'Pending Review',
      value: summary.pending,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
    {
      label: 'Accepted',
      value: summary.accepted,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    },
    {
      label: 'Rejected',
      value: summary.rejected,
      icon: XCircle,
      color: 'bg-rose-50 text-rose-700 border border-rose-200',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Banner */}
        <div className="bg-navy-900 rounded-2xl p-6 sm:p-8 text-white mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Customer Portal
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              You have{' '}
              <span className="font-semibold text-gold-400">
                {summary.remainingQuota} of 2
              </span>{' '}
              nomination slots remaining for this cycle.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/nominate"
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition ${
                summary.remainingQuota > 0
                  ? 'bg-gold-500 text-navy-950 hover:bg-gold-400'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Nominate Someone
            </Link>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your dashboard..." />
        ) : (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {statCards.map((card) => (
                <div
                  key={card.label}
                  className={`rounded-2xl p-6 shadow-sm ${
                    card.color.includes('bg-navy-900')
                      ? card.color
                      : 'bg-white border border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-sm font-medium ${
                        card.color.includes('bg-navy-900')
                          ? 'text-slate-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {card.label}
                    </span>
                    <card.icon
                      className={`h-5 w-5 ${
                        card.color.includes('bg-navy-900')
                          ? 'text-gold-400'
                          : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <p className="mt-3 text-3xl font-bold">{card.value}</p>
                </div>
              ))}
            </div>

            {/* Recent Nominations */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">Recent Nominations</h2>
                  <p className="text-xs text-slate-500">
                    Your latest submitted award nominations
                  </p>
                </div>
                <Link
                  to="/my-nominations"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-navy-800 hover:text-gold-600"
                >
                  View all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {nominations.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Award}
                    title="No nominations submitted yet"
                    description="Browse our active award categories and submit your first nomination."
                    action={
                      <Link
                        to="/nominate"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
                      >
                        <PlusCircle className="h-4 w-4" />
                        Submit Nomination
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {nominations.map((nom) => (
                    <div
                      key={nom._id}
                      className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold text-gold-600 bg-amber-50 px-2 py-0.5 rounded">
                            {nom.nominationId}
                          </span>
                          <span className="text-sm font-semibold text-navy-900">
                            {nom.nomineeName}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {nom.awardId?.title || 'Award'} • Submitted{' '}
                          {new Date(nom.submittedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <StatusBadge status={nom.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
