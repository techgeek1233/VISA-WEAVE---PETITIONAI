import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import usePetitionStore from '../store/usePetitionStore';
import { 
  FileText, Plus, Search, Filter, ArrowUpDown, 
  MoreVertical, ChevronRight, Loader2 
} from 'lucide-react';

const statusColor = {
  Draft:       'bg-slate-500/20 text-slate-300 border-slate-500/30',
  'In Review': 'bg-warning/20 text-warning border-warning/30',
  Submitted:   'bg-accent/20 text-accent border-accent/30',
  Approved:    'bg-success/20 text-success border-success/30',
  Rejected:    'bg-danger/20 text-danger border-danger/30',
};

export default function Petitions() {
  const { petitions, loading, loadPetitions } = usePetitionStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    loadPetitions();
  }, []);

  const filteredPetitions = petitions.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                         p.type.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Your Petitions</h2>
          <p className="text-slate-400 text-sm">Manage and track your active legal applications</p>
        </div>
        <Link to="/petitions/new" className="btn-primary">
          <Plus size={18} /> New Petition
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search petitions by title or type..." 
            className="input pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-slate-400" />
          <select 
            className="input py-2 min-w-[140px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="In Review">In Review</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={32} className="animate-spin text-primary-400" />
          </div>
        ) : filteredPetitions.length === 0 ? (
          <div className="text-center py-20">
            <FileText size={48} className="mx-auto text-slate-700 mb-4" />
            <p className="text-white font-semibold">No petitions found</p>
            <p className="text-slate-500 text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Petition Details</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Progress</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredPetitions.map((p) => (
                  <tr key={p._id} className="table-row group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary-600/20 flex items-center justify-center text-primary-400">
                          <FileText size={18} />
                        </div>
                        <div>
                          <p className="font-semibold text-white group-hover:text-primary-400 transition-colors">{p.title}</p>
                          <p className="text-xs text-slate-500">ID: {p._id.slice(-8).toUpperCase()}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-300">{p.type}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 min-w-[80px] bg-white/10 rounded-full h-1.5">
                          <div 
                            className="h-1.5 rounded-full bg-gradient-to-r from-primary-500 to-accent" 
                            style={{ width: `${p.progress}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-400">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge border ${statusColor[p.status]}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link to={`/petitions/${p._id}`} className="text-slate-500 hover:text-white transition-colors">
                        <ChevronRight size={20} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
