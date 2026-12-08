import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-400 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5 text-white mb-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center">
                <Award className="h-4 w-4 text-navy-950" />
              </div>
              <span className="font-serif text-lg font-bold">
                OCAI <span className="text-gold-400">Awards</span>
              </span>
            </div>
            <p className="text-sm leading-relaxed">
              Celebrating excellence, innovation, and community leadership across
              generations. Submit and track your official award nominations online.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/awards" className="hover:text-gold-400 transition">
                  Browse Awards
                </Link>
              </li>
              <li>
                <Link to="/nominate" className="hover:text-gold-400 transition">
                  Submit a Nomination
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-gold-400 transition">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Eligibility & Rules
            </h4>
            <ul className="space-y-2 text-sm">
              <li>Up to 2 nominations per registered account</li>
              <li>Guardian details required for ages 8–17</li>
              <li>Unique OCAI Nomination ID issued instantly</li>
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} OCAI Awards — Nomination & Management System.</p>
          <p>Built with MERN Stack</p>
        </div>
      </div>
    </footer>
  );
}
