import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Award, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';

export default function NominatePage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedAwardId = searchParams.get('awardId') || '';

  const [awards, setAwards] = useState([]);
  const [loadingAwards, setLoadingAwards] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNomination, setSubmittedNomination] = useState(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    nominationType: 'Someone Else',
    nomineeName: '',
    nomineeEmail: '',
    nomineeMobile: '',
    awardId: preselectedAwardId,
    age: '',
    socialMediaUrl: '',
    biography: '',
    guardianName: '',
    guardianContact: '',
  });

  useEffect(() => {
    const fetchActiveAwards = async () => {
      try {
        const res = await api.get('/awards?isActive=true&limit=100');
        setAwards(res.data.data.awards || []);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load active awards.'));
      } finally {
        setLoadingAwards(false);
      }
    };
    fetchActiveAwards();
  }, []);

  const selectedAward = awards.find((a) => a._id === form.awardId);
  const numericAge = Number(form.age);
  const requiresGuardian =
    form.age !== '' && !Number.isNaN(numericAge) && numericAge >= 8 && numericAge <= 17;

  const handleTypeChange = (type) => {
    setError('');
    if (type === 'Self' && user) {
      setForm((prev) => ({
        ...prev,
        nominationType: type,
        nomineeName: user.name || '',
        nomineeEmail: user.email || '',
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        nominationType: type,
        nomineeName: '',
        nomineeEmail: '',
      }));
    }
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.awardId) {
      setError('Please select an award category.');
      return;
    }
    if (!form.nomineeName.trim() || !form.nomineeEmail.trim() || !form.nomineeMobile.trim()) {
      setError('Nominee name, email, and mobile number are required.');
      return;
    }
    if (!form.age || Number.isNaN(numericAge) || numericAge < 1 || numericAge > 120) {
      setError('Please enter a valid age between 1 and 120.');
      return;
    }
    if (selectedAward && (numericAge < selectedAward.minimumAge || numericAge > selectedAward.maximumAge)) {
      setError(
        `Nominee age (${numericAge}) must be between ${selectedAward.minimumAge} and ${selectedAward.maximumAge} for "${selectedAward.title}".`
      );
      return;
    }
    if (requiresGuardian && (!form.guardianName.trim() || !form.guardianContact.trim())) {
      setError(
        'Parent or legal guardian name and contact information are required for nominees aged 8 to 17.'
      );
      return;
    }
    if (form.biography.trim().length < 20) {
      setError('Short introduction / biography must be at least 20 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        age: numericAge,
      };
      const res = await api.post('/nominations', payload);
      setSubmittedNomination(res.data.data.nomination);
      toast.success('Nomination submitted successfully!');
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to submit nomination.');
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {submittedNomination ? (
          <div className="bg-white rounded-2xl border border-emerald-200 shadow-sm p-8 text-center animate-fade-in">
            <div className="mx-auto h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
              Nomination Confirmed!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your nomination has been recorded and is now pending review.
            </p>

            <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Nomination ID:</span>
                <span className="font-mono font-bold text-navy-900">
                  {submittedNomination.nominationId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Nominee:</span>
                <span className="font-semibold text-navy-900">
                  {submittedNomination.nomineeName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Award:</span>
                <span className="font-semibold text-navy-900">
                  {submittedNomination.awardId?.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-semibold text-amber-700">
                  {submittedNomination.status}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/my-nominations"
                className="px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
              >
                View My Nominations
              </Link>
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 animate-fade-in">
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gold-600">
                <Award className="h-4 w-4" /> Official Entry Form
              </div>
              <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-navy-900">
                Submit a Nomination
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Each account may submit up to 2 nominations. Guardian details are required
                for nominees aged 8–17.
              </p>
            </div>

            {loadingAwards ? (
              <LoadingSpinner text="Loading active award categories..." />
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Nomination Type */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nomination Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Self', 'Someone Else'].map((type) => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => handleTypeChange(type)}
                        className={`py-2.5 px-4 rounded-xl border text-sm font-semibold transition ${
                          form.nominationType === type
                            ? 'bg-navy-900 text-white border-navy-900'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Award Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Award Category *
                  </label>
                  <select
                    name="awardId"
                    value={form.awardId}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
                    required
                  >
                    <option value="">-- Select an active award --</option>
                    {awards.map((award) => (
                      <option key={award._id} value={award._id}>
                        {award.title} ({award.category} • Ages {award.minimumAge}–
                        {award.maximumAge})
                      </option>
                    ))}
                  </select>
                  {selectedAward && (
                    <p className="mt-1.5 text-xs text-slate-500">
                      Eligibility: {selectedAward.eligibilityCriteria}
                    </p>
                  )}
                </div>

                {/* Nominee Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Nominee Full Name *
                    </label>
                    <input
                      type="text"
                      name="nomineeName"
                      value={form.nomineeName}
                      onChange={handleChange}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Nominee Email *
                    </label>
                    <input
                      type="email"
                      name="nomineeEmail"
                      value={form.nomineeEmail}
                      onChange={handleChange}
                      placeholder="nominee@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      name="nomineeMobile"
                      value={form.nomineeMobile}
                      onChange={handleChange}
                      placeholder="+1 555 234 5678"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Nominee Age *
                    </label>
                    <input
                      type="number"
                      name="age"
                      min="1"
                      max="120"
                      value={form.age}
                      onChange={handleChange}
                      placeholder="e.g. 24"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                      required
                    />
                  </div>
                </div>

                {/* Conditional Guardian Fields (Age 8-17) */}
                {requiresGuardian && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-4 animate-fade-in">
                    <div>
                      <h3 className="text-sm font-bold text-amber-900">
                        Parent / Legal Guardian Information Required
                      </h3>
                      <p className="text-xs text-amber-800">
                        Because the nominee is aged 8–17, parent or legal guardian details
                        are mandatory.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-amber-900 mb-1">
                          Guardian Full Name *
                        </label>
                        <input
                          type="text"
                          name="guardianName"
                          value={form.guardianName}
                          onChange={handleChange}
                          placeholder="Parent / Guardian Name"
                          className="w-full px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-amber-900 mb-1">
                          Guardian Contact (Phone or Email) *
                        </label>
                        <input
                          type="text"
                          name="guardianContact"
                          value={form.guardianContact}
                          onChange={handleChange}
                          placeholder="+1 555 987 6543"
                          className="w-full px-3.5 py-2 rounded-xl border border-amber-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Social Media / Portfolio URL (Optional)
                  </label>
                  <input
                    type="url"
                    name="socialMediaUrl"
                    value={form.socialMediaUrl}
                    onChange={handleChange}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Short Introduction / Biography *
                  </label>
                  <textarea
                    name="biography"
                    rows="4"
                    value={form.biography}
                    onChange={handleChange}
                    placeholder="Describe the nominee's achievements, impact, and why they deserve this award (minimum 20 characters)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-navy-900 text-white font-semibold text-sm hover:bg-navy-800 disabled:opacity-60 transition"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Submitting Nomination...' : 'Submit Nomination'}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
