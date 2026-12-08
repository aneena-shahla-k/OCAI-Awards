import { useEffect, useState } from 'react';
import {
  Users,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setData(res.data.data);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load admin statistics.'));
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading live dashboard statistics..." />;
  }

  const stats = data?.stats || {};
  const recentNominations = data?.recentNominations || [];
  const categoryBreakdown = data?.categoryBreakdown || [];
  const maxCategoryCount = Math.max(...categoryBreakdown.map((c) => c.count), 1);

  const cards = [
    { label: 'Registered Users', value: stats.totalUsers ?? 0, icon: Users, accent: 'text-blue-600 bg-blue-50' },
    { label: 'Total Nominations', value: stats.totalNominations ?? 0, icon: FileText, accent: 'text-navy-900 bg-slate-100' },
    { label: 'Pending Review', value: stats.pendingNominations ?? 0, icon: Clock, accent: 'text-amber-600 bg-amber-50' },
    { label: 'Accepted', value: stats.acceptedNominations ?? 0, icon: CheckCircle2, accent: 'text-emerald-600 bg-emerald-50' },
    { label: 'Rejected', value: stats.rejectedNominations ?? 0, icon: XCircle, accent: 'text-rose-600 bg-rose-50' },
    { label: 'Active Awards', value: `${stats.activeAwards ?? 0} / ${stats.totalAwards ?? 0}`, icon: Trophy, accent: 'text-gold-600 bg-amber-50' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Live overview of OCAI Awards registrations, categories, and nominations.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <p className="mt-2 text-3xl font-bold text-navy-900">{card.value}</p>
            </div>
            <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${card.accent}`}>
              <card.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Chart */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900 mb-4">
            Nominations by Category
          </h2>
          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No nominations submitted yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((item) => (
                <div key={item.category}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{item.category}</span>
                    <span className="font-semibold text-navy-900">{item.count}</span>
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold-500 rounded-full transition-all duration-500"
                      style={{ width: `${(item.count / maxCategoryCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Nominations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy-900 mb-4">
            Recent Submissions
          </h2>
          {recentNominations.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No recent nominations found.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentNominations.map((nom) => (
                <div
                  key={nom._id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900 truncate">
                      {nom.nomineeName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {nom.nominationId} • {nom.awardId?.title || 'Award'}
                    </p>
                  </div>
                  <StatusBadge status={nom.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
