import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';
import { 
  User, Mail, Phone, Lock, 
  Bell, Shield, Globe, Save,
  Loader2, Camera
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, updateUser, loading } = useAuthStore();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password && formData.password !== formData.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    
    try {
      await updateUser(formData);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Account Settings</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Navigation */}
        <div className="space-y-2">
          {[
            { icon: User, label: 'General', active: true },
            { icon: Lock, label: 'Security' },
            { icon: Bell, label: 'Notifications' },
            { icon: Shield, label: 'Privacy' },
            { icon: Globe, label: 'Preferences' }
          ].map((item) => (
            <button 
              key={item.label}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                ${item.active ? 'bg-primary-600 text-white shadow-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>

        {/* Right: Content */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="card p-8 space-y-8">
            {/* Avatar Section */}
            <div className="flex flex-col items-center sm:flex-row gap-6">
              <div className="relative group">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent flex items-center justify-center text-white text-3xl font-bold shadow-glow-lg overflow-hidden">
                  {user?.avatar ? <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" /> : user?.name?.charAt(0)}
                </div>
                <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-dark-800 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-xl">
                  <Camera size={16} />
                </button>
              </div>
              <div className="text-center sm:text-left">
                <h3 className="text-lg font-bold text-white">Profile Photo</h3>
                <p className="text-sm text-slate-500 mt-1">Update your photo to personalize your dashboard</p>
                <div className="flex gap-2 mt-3">
                  <button type="button" className="text-xs font-bold text-primary-400 hover:underline">UPLOAD NEW</button>
                  <button type="button" className="text-xs font-bold text-danger/70 hover:underline">REMOVE</button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="label">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input name="name" className="input pl-9" value={formData.name} onChange={handleChange} />
                </div>
              </div>

              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input className="input pl-9 opacity-50 cursor-not-allowed" value={user?.email} disabled />
                </div>
              </div>

              <div>
                <label className="label">Phone Number</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input name="phone" className="input pl-9" value={formData.phone} onChange={handleChange} />
                </div>
              </div>

              <div className="sm:col-span-2 pt-4 border-t border-white/5">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Update Password</h3>
              </div>

              <div>
                <label className="label">New Password</label>
                <input name="password" type="password" className="input" placeholder="Leave blank to keep same" value={formData.password} onChange={handleChange} />
              </div>

              <div>
                <label className="label">Confirm New Password</label>
                <input name="confirmPassword" type="password" className="input" value={formData.confirmPassword} onChange={handleChange} />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button type="submit" disabled={loading} className="btn-primary min-w-[140px] justify-center">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          {/* Danger Zone */}
          <div className="card p-8 border-danger/20 bg-danger/5">
            <h3 className="text-lg font-bold text-danger flex items-center gap-2">
              <Shield size={20} /> Danger Zone
            </h3>
            <p className="text-sm text-slate-400 mt-2">
              Deleting your account is permanent and cannot be undone. All your petitions and documents will be removed.
            </p>
            <button className="mt-4 px-4 py-2 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm font-bold hover:bg-danger/20 transition-all">
              DELETE ACCOUNT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
