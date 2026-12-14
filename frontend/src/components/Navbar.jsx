import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleDashboardPath } from '../utils/constants';

const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#172554] text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-[#172554]">
              Civic<span className="text-[#2563EB]">Fix</span>
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-slate-500 -mt-1">
              Bengaluru Civic Portal
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a href="/#how-it-works" className="hover:text-[#172554] transition">
            How It Works
          </a>
          <a href="/#categories" className="hover:text-[#172554] transition">
            Categories
          </a>
          <Link to="/track" className="hover:text-[#172554] transition">
            Track Complaint
          </Link>
          <a href="/#why-civicfix" className="hover:text-[#172554] transition">
            Why CivicFix
          </a>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to={getRoleDashboardPath(user.role)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#172554] text-white text-sm font-semibold hover:bg-blue-900 transition shadow-sm"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition shadow-sm"
              >
                Report an Issue
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block text-sm font-medium text-slate-700 py-1.5"
          >
            How It Works
          </a>
          <a
            href="/#categories"
            onClick={() => setMobileOpen(false)}
            className="block text-sm font-medium text-slate-700 py-1.5"
          >
            Categories
          </a>
          <Link
            to="/track"
            onClick={() => setMobileOpen(false)}
            className="block text-sm font-medium text-slate-700 py-1.5"
          >
            Track Complaint
          </Link>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to={getRoleDashboardPath(user.role)}
                className="w-full text-center px-4 py-2.5 rounded-lg bg-[#172554] text-white text-sm font-semibold"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="w-full text-center px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="w-full text-center px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
                >
                  Report an Issue
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;

