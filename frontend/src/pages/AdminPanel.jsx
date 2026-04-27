import { useEffect, useState } from 'react';
import { fetchAdminStats, fetchAllUsers, fetchAttorneys, updateUserRole, deactivateUser } from '../services/api';
import { 
  Users, Shield, Briefcase, FileText, 
  TrendingUp, CheckCircle, XCircle, 
  Search, Filter, MoreHorizontal, Loader2,
  AlertTriangle, UserCheck, UserMinus
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetchAdminStats(),
        fetchAllUsers()
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await updateUserRole(userId, { role });
      toast.success('Role updated');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeactivate = async (userId) => {
    try {
      await deactivateUser(userId);
      toast.success('User status updated');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && !stats) return (
    <div className="flex items-center justify-center h-full">
      <Loader2 size={32} className="animate-spin text-primary-400" />
    </div>
  );

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Admin Header */}
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-danger/20 flex items-center justify-center text-danger border border-danger/30">
          <Shield size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">System Administration</h2>
          <p className="text-slate-400 text-sm">Platform oversight and user management</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: Users, label: 'Total Users', value: stats?.totalUsers, color: 'text-primary-400', bg: 'bg-primary-500/10' },
          { icon: Briefcase, label: 'Attorneys', value: stats?.totalAttorneys, color: 'text-accent', bg: 'bg-accent/10' },
          { icon: FileText, label: 'Total Petitions', value: stats?.totalPetitions, color: 'text-warning', bg: 'bg-warning/10' },
          { icon: TrendingUp, label: 'Platform Growth', value: '+12%', color: 'text-success', bg: 'bg-success/10' },
        ].map((s, i) => (
          <div key={i} className="card p-6 flex flex-col items-center text-center">
            <div className={`w-12 h-12 rounded-xl ${s.bg} ${s.color} flex items-center justify-center mb-3`}>
              <s.icon size={24} />
            </div>
            <p className="text-2xl font-bold text-white">{s.value}</p>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* User Management Table */}
      <div className="card overflow-hidden">
        <div className="p-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-white">User Management</h3>
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search users..." 
              className="input pl-9 py-2 text-sm" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Joined</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="table-row group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center font-bold text-xs text-slate-300">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select 
                      className="bg-transparent text-sm text-slate-300 outline-none border border-white/10 rounded px-2 py-1"
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                    >
                      <option value="user" className="bg-dark-800">User</option>
                      <option value="attorney" className="bg-dark-800">Attorney</option>
                      <option value="admin" className="bg-dark-800">Admin</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge ${u.isActive ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleDeactivate(u._id)}
                        className={`p-2 rounded-lg transition-colors ${u.isActive ? 'text-danger hover:bg-danger/10' : 'text-success hover:bg-success/10'}`}
                        title={u.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {u.isActive ? <UserMinus size={18} /> : <UserCheck size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
