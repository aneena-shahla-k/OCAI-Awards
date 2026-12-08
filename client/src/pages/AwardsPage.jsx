import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trophy, ArrowRight, Filter } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

export default function AwardsPage() {
  const [awards, setAwards] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchAwards = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (statusFilter === 'active') params.append('isActive', 'true');
      if (statusFilter === 'inactive') params.append('isActive', 'false');

      const res = await api.get(`/awards?${params.toString()}`);
      setAwards(res.data.data.awards || []);
      setCategories(res.data.data.categories || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load award categories.'));
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchAwards, 250);
    return () => clearTimeout(timer);
  }, [fetchAwards]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
            2026 Awards Directory
          </span>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold text-navy-900">
            Award Categories
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl">
            Browse all OCAI Award categories, review age eligibility criteria, and submit
            your nomination for active categories.
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-8 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search awards by title, description, or eligibility..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive / Closed</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', ...categories].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <LoadingSpinner text="Fetching award categories..." />
        ) : awards.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No awards match your filters"
            description="Try adjusting your search keywords or clearing the category filter."
            action={
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {awards.map((award) => (
              <div
                key={award._id}
                className={`bg-white rounded-2xl border p-6 shadow-sm flex flex-col justify-between transition ${
                  award.isActive
                    ? 'border-slate-200 hover:shadow-md'
                    : 'border-slate-200 opacity-80 bg-slate-50/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-navy-900/5 text-navy-800">
                      {award.category}
                    </span>
                    <StatusBadge status={award.isActive ? 'Active' : 'Inactive'} />
                  </div>
                  <h2 className="text-lg font-bold text-navy-900">{award.title}</h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {award.description}
                  </p>
                  <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600 space-y-1">
                    <p>
                      <span className="font-semibold text-navy-900">Age Eligibility:</span>{' '}
                      {award.minimumAge} – {award.maximumAge} years
                    </p>
                    <p>
                      <span className="font-semibold text-navy-900">Criteria:</span>{' '}
                      {award.eligibilityCriteria}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  {award.isActive ? (
                    <Link
                      to={`/nominate?awardId=${award._id}`}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gold-500 text-navy-950 font-semibold text-sm hover:bg-gold-400 transition"
                    >
                      Nominate Now <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-200 text-slate-500 font-semibold text-sm cursor-not-allowed"
                    >
                      Nominations Closed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
