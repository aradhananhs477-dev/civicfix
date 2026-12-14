import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  MapPin,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Construction,
  Trash2,
  Droplets,
  Waves,
  Lightbulb,
  TrafficCone,
  Trees,
  AlertOctagon,
  Layers,
  Camera,
  UserCheck,
  BellRing,
  BarChart3,
  Phone,
  Mail,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../services/api';

const CATEGORY_CARDS = [
  { name: 'Road Damage / Potholes', icon: Construction, desc: 'Potholes, sunken roads, and damaged footpaths' },
  { name: 'Garbage Collection', icon: Trash2, desc: 'Missed BBMP tipper routes and black spots' },
  { name: 'Water Supply Issues', icon: Droplets, desc: 'Cauvery line leaks, low pressure, and contamination' },
  { name: 'Drainage and Sewage', icon: Waves, desc: 'Blocked stormwater drains and overflowing manholes' },
  { name: 'Streetlight Problems', icon: Lightbulb, desc: 'Non-functional LED poles and dark stretches' },
  { name: 'Traffic and Road Blockages', icon: TrafficCone, desc: 'Illegal dumping, fallen branches, and chokepoints' },
  { name: 'Lake Pollution', icon: Trees, desc: 'Sewage inlets, frothing, and lake bund encroachment' },
  { name: 'Public Safety', icon: AlertOctagon, desc: 'Exposed electrical boxes and hazardous structures' },
  { name: 'Other Civic Issues', icon: Layers, desc: 'Parks, public toilets, and ward infrastructure' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Report with Evidence',
    desc: 'Select a civic category, pin your Bengaluru ward & PIN code, and attach photo evidence in under 60 seconds.',
    icon: Camera,
  },
  {
    step: '02',
    title: 'Smart Triage & Assignment',
    desc: 'Civic administrators prioritize the issue and assign it directly to the responsible BBMP or zonal official.',
    icon: UserCheck,
  },
  {
    step: '03',
    title: 'Live Field Progress',
    desc: 'Officials update work status and resolution remarks on-site while you receive instant notifications.',
    icon: BellRing,
  },
  {
    step: '04',
    title: 'Verified Closure',
    desc: 'Track the complete status timeline from Pending to Resolved with full accountability.',
    icon: CheckCircle2,
  },
];

const LandingPage = () => {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    inProgress: 0,
    resolutionRate: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/complaints/public-stats');
        if (data?.stats) {
          setStats(data.stats);
        }
      } catch {
        // Keep zeroed defaults if API is unreachable during static preview
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#172554] via-[#1e3a8a] to-[#1d4ed8] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/60 border border-blue-400/30 text-xs font-semibold text-blue-100">
              <MapPin className="w-3.5 h-3.5 text-sky-300" />
              Serving All 198+ Wards Across Bengaluru, Karnataka
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Building a Better Bengaluru, One Complaint at a Time.
            </h1>
            <p className="text-base sm:text-lg text-blue-100 max-w-2xl leading-relaxed">
              CivicFix connects Bengaluru residents directly with municipal officials and
              administrators to report potholes, waste accumulation, water leaks, streetlight
              outages, and lake pollution with transparent end-to-end status tracking.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#172554] font-bold text-sm hover:bg-blue-50 transition shadow-lg"
              >
                Report an Issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-800/70 border border-blue-300/40 text-white font-semibold text-sm hover:bg-blue-800 transition"
              >
                <Search className="w-4 h-4" />
                Track Complaint
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <div>
                  <p className="text-xs text-blue-200 font-medium">Live Civic Workflow</p>
                  <p className="text-sm font-bold">Transparent Complaint Lifecycle</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold border border-emerald-400/30">
                  Real-Time Tracking
                </span>
              </div>
              <div className="space-y-3 text-sm">
                {[
                  { label: 'Submitted & Verified', loc: 'Koramangala • 560034', badge: 'Pending' },
                  { label: 'Assigned to Zonal Engineer', loc: 'Indiranagar • 560038', badge: 'Assigned' },
                  { label: 'Field Repair Underway', loc: 'Whitefield • 560066', badge: 'In Progress' },
                  { label: 'Issue Closed with Remarks', loc: 'Malleshwaram • 560003', badge: 'Resolved' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between bg-white/10 rounded-xl px-4 py-3"
                  >
                    <div>
                      <p className="font-semibold text-white">{row.label}</p>
                      <p className="text-xs text-blue-200">{row.loc}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white/15 text-white">
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-10 w-full">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Civic Reports', value: stats.total, color: 'text-[#172554]' },
            { label: 'Issues Resolved', value: stats.resolved, color: 'text-emerald-600' },
            { label: 'Active Field Tasks', value: stats.inProgress, color: 'text-[#2563EB]' },
            { label: 'Resolution Rate', value: `${stats.resolutionRate}%`, color: 'text-amber-600' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center"
            >
              <p className={`text-2xl sm:text-3xl font-extrabold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            Simple 4-Step Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] mt-2">
            How CivicFix Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Designed for rapid reporting by citizens and accountable resolution by municipal teams.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-extrabold text-slate-300">{item.step}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Complaint Categories */}
      <section id="categories" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              9 Core Civic Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] mt-2">
              Report Any Neighbourhood Issue
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Categorized routing ensures your complaint reaches the right engineering or sanitation desk.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              return (
                <div
                  key={cat.name}
                  className="p-5 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-white hover:border-blue-300 hover:shadow-sm transition flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#172554] text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    <p className="text-xs text-slate-600 mt-1">{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose CivicFix */}
      <section id="why-civicfix" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
              Built for Governance & Trust
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#172554] mt-2">
              Why Choose CivicFix for Bengaluru?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Traditional helplines leave citizens guessing after filing a grievance. CivicFix
              enforces role-based workflows, audit-ready status timelines, and real-time analytics.
            </p>
            <div className="mt-6 space-y-4">
              {[
                {
                  icon: Clock,
                  title: 'Full Status History Timeline',
                  desc: 'Every transition from Pending to Assigned, In Progress, and Resolved is timestamped.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Role-Based Access & Security',
                  desc: 'Protected JWT sessions separate Citizen, Official, and Admin capabilities cleanly.',
                },
                {
                  icon: BarChart3,
                  title: 'Ward & Category Analytics',
                  desc: 'Administrators spot recurring bottlenecks across Bengaluru PIN codes instantly.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-lg bg-blue-100 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{feat.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{feat.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-[#172554] text-white rounded-2xl p-8 shadow-xl space-y-5">
            <h3 className="text-xl font-bold">Ready to report an issue in your ward?</h3>
            <p className="text-sm text-blue-100 leading-relaxed">
              Create your free citizen account to submit photo evidence, track official assignment,
              and receive status notifications for your Bengaluru neighbourhood.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-sm font-semibold text-white transition"
              >
                Create Citizen Account
              </Link>
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-semibold text-white transition"
              >
                Official / Admin Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#0f172a] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <ShieldCheck className="w-5 h-5 text-[#2563EB]" />
              CivicFix Bengaluru
            </div>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              Smart Civic Complaint Management System built to streamline urban issue reporting and
              municipal resolution across Bengaluru, Karnataka.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Quick Links</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/track" className="hover:text-white transition">
                  Track Complaint Status
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Citizen Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Portal Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Bengaluru Civic Desk</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                N.R. Square, Sampangi Rama Nagar, Bengaluru 560002
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#2563EB]" />
                +91 80 2266 0000 (Civic Support)
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
                support@civicfix.in
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} CivicFix Bengaluru • B.Tech Backend Development CIA 3 Project
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;

