import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Users,
  FileCheck2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedAwards = async () => {
      try {
        const res = await api.get('/awards?isActive=true&limit=6');
        setAwards(res.data.data.awards || []);
      } catch {
        setAwards([]);
      } finally {
        setLoading(false);
      }
    };
    fetchFeaturedAwards();
  }, []);

  const primaryCta = isAuthenticated
    ? isAdmin
      ? '/admin'
      : '/nominate'
    : '/register';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.18),transparent_55%)]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              2026 Official Nominations Open
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Honoring Visionaries, Innovators &{' '}
              <span className="text-gold-400">Changemakers</span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-relaxed max-w-2xl">
              The OCAI Awards recognize outstanding individuals making a measurable
              difference across technology, youth innovation, arts, sustainability, and
              community leadership. Nominate yourself or someone inspiring today.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to={primaryCta}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gold-500 text-navy-950 font-semibold hover:bg-gold-400 transition shadow-lg shadow-gold-500/20"
              >
                {isAuthenticated ? 'Submit a Nomination' : 'Nominate Now'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/awards"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 text-white font-semibold hover:bg-white/15 border border-white/15 transition"
              >
                Explore Award Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About OCAI Awards */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-1">
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                About OCAI Awards
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-navy-900">
                A Transparent, Merit-First Recognition Platform
              </h2>
            </div>
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <ShieldCheck className="h-7 w-7 text-gold-600 mb-3" />
                <h3 className="font-semibold text-navy-900">Verified Eligibility</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Every category defines clear age and achievement criteria, with guardian
                  safeguards for youth nominees aged 8–17.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <FileCheck2 className="h-7 w-7 text-gold-600 mb-3" />
                <h3 className="font-semibold text-navy-900">Instant Tracking ID</h3>
                <p className="mt-1.5 text-sm text-slate-600">
                  Receive a unique OCAI nomination ID upon submission and track review
                  status and jury remarks in real time.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Available Award Categories */}
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-gold-600">
                Award Categories
              </span>
              <h2 className="mt-1.5 font-serif text-3xl font-bold text-navy-900">
                Active 2026 Categories
              </h2>
            </div>
            <Link
              to="/awards"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-800 hover:text-gold-600 transition"
            >
              View all awards <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading award categories..." />
          ) : awards.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              No active award categories are currently listed. Check back soon!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {awards.map((award) => (
                <div
                  key={award._id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-navy-900/5 text-navy-800">
                        {award.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        Ages {award.minimumAge}–{award.maximumAge}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">{award.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">
                      {award.description}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/nominate?awardId=${award._id}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-600 hover:text-gold-500"
                    >
                      Nominate Now <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Award className="h-5 w-5 text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How Nomination Works */}
      <section className="py-16 bg-navy-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-gold-400">
              Simple Process
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold">
              How Nomination Works
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Users,
                title: 'Create Your Account',
                desc: 'Register in seconds as a nominator. Each registered account can submit up to 2 official nominations.',
              },
              {
                step: '02',
                icon: Award,
                title: 'Select Award & Submit',
                desc: 'Choose an active award category, verify age eligibility, and share the nominee’s biography and achievements.',
              },
              {
                step: '03',
                icon: CheckCircle2,
                title: 'Track Review Status',
                desc: 'Get your unique OCAI Nomination ID immediately and monitor Pending, Accepted, or Rejected updates.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-7 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <item.icon className="h-7 w-7 text-gold-400" />
                  <span className="font-serif text-2xl font-bold text-white/25">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to={primaryCta}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gold-500 text-navy-950 font-semibold hover:bg-gold-400 transition"
            >
              Start Your Nomination <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
