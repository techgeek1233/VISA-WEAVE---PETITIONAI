import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import usePetitionStore from '../store/usePetitionStore';
import useAuthStore from '../store/useAuthStore';
import {
  FileText, CheckCircle, Clock, XCircle, TrendingUp,
  Plus, ArrowRight, AlertCircle, Users, Loader2
} from 'lucide-react';

const statusColor = {
  Draft:       'bg-slate-500/20 text-slate-300 border-slate-500/30',
  'In Review': 'bg-warning/20 text-warning border-warning/30',
  Submitted:   'bg-accent/20 text-accent border-accent/30',
  Approved:    'bg-success/20 text-success border-success/30',
  Rejected:    'bg-danger/20 text-danger border-danger/30',
};

const priorityColor = {
  Low: 'bg-slate-500/20 text-slate-400',
  Medium: 'bg-accent/20 text-accent',
  High: 'bg-warning/20 text-warning',
  Urgent: 'bg-danger/20 text-danger',
};

function StatCard({ icon: Icon, label, value, color, change }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={22} />
        </div>
        {change !== undefined && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${change >= 0 ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold text-white">{value ?? '—'}</p>
        <p className="text-sm text-slate-400 mt-0.5">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const { petitions, stats, loading, loadPetitions, loadStats } = usePetitionStore();

  useEffect(() => {
    loadPetitions();
    loadStats();
  }, []);

  const recent = petitions.slice(0, 5);

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600/30 to-accent/20 border border-primary-500/30 p-6">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600/10 to-transparent" />
        <div className="relative">
          <p className="text-primary-300 font-medium text-sm mb-1">Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'} 👋</p>
          <h2 className="text-2xl font-bold text-white">{user?.name}</h2>
          <p className="text-slate-400 mt-1 text-sm">Here's what's happening with your petitions today.</p>
        </div>
        <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary-500/20 blur-2xl" />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard icon={FileText}    label="Total"      value={stats?.total}    color="bg-primary-500/20 text-primary-400" />
        <StatCard icon={AlertCircle} label="Draft"      value={stats?.draft}    color="bg-slate-500/20 text-slate-400" />
        <StatCard icon={Clock}       label="In Review"  value={stats?.inReview} color="bg-warning/20 text-warning" />
        <StatCard icon={TrendingUp}  label="Submitted"  value={stats?.submitted} color="bg-accent/20 text-accent" />
        <StatCard icon={CheckCircle} label="Approved"   value={stats?.approved} color="bg-success/20 text-success" />
        <StatCard icon={XCircle}     label="Rejected"   value={stats?.rejected} color="bg-danger/20 text-danger" />
      </div>

      {/* Recent petitions */}
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h3 className="text-lg font-bold text-white">Recent Petitions</h3>
          <Link to="/petitions" className="btn-secondary text-sm py-1.5 px-3">
            View All <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary-400" />
          </div>
        ) : recent.length === 0 ? (
          <div className="text-center py-16">
            <FileText size={40} className="mx-auto text-slate-600 mb-3" />
            <p className="text-slate-400 font-medium">No petitions yet</p>
            <p className="text-slate-500 text-sm mb-5">Start by creating your first petition</p>
            <Link to="/petitions/new" className="btn-primary">
              <Plus size={16} /> New Petition
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {recent.map((p) => (
              <Link to={`/petitions/${p._id}`} key={p._id}
                className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center shrink-0">
                  <FileText size={18} className="text-primary-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate group-hover:text-primary-300 transition-colors">{p.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{p.type} • {new Date(p.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden md:block w-24 bg-white/10 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full bg-gradient-to-r from-primary-500 to-accent transition-all" style={{ width: `${p.progress}%` }} />
                  </div>
                  <span className={`badge border ${statusColor[p.status]}`}>{p.status}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { to: '/petitions/new', icon: Plus,       label: 'New Petition',    desc: 'Start filing a new petition',    color: 'from-primary-600/30 to-primary-800/20 border-primary-500/30' },
          { to: '/documents',     icon: FileText,    label: 'Upload Documents',desc: 'Add supporting documents',       color: 'from-accent/20 to-accent/5 border-accent/30' },
          { to: '/ai-chat',       icon: Users,       label: 'Ask AI Assistant',desc: 'Get instant legal guidance',     color: 'from-success/20 to-success/5 border-success/30' },
        ].map(({ to, icon: Icon, label, desc, color }) => (
          <Link key={to} to={to}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} border p-5 hover:-translate-y-0.5 hover:shadow-glow transition-all duration-300 group`}>
            <Icon size={24} className="text-white mb-3 group-hover:scale-110 transition-transform" />
            <p className="font-bold text-white">{label}</p>
            <p className="text-sm text-slate-400 mt-0.5">{desc}</p>
            <ArrowRight size={16} className="absolute right-4 bottom-4 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
}
