import { useState } from 'react';
import { Mail, User, Building, Send, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { inviteAttorney } from '../services/api';

export default function AttorneyInvite({ petitionId, onComplete }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    firm: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await inviteAttorney(petitionId, form);
      if (data.success) {
        toast.success(data.message || 'Invitation sent!');
        setSent(true);
        if (onComplete) onComplete(form);
      }
    } catch (err) {
      console.error('❌ FRONTEND API ERROR:', err.response?.data || err.message);
      const msg = err.response?.data?.message || 'Failed to send invitation';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <div className="text-center py-10 animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center text-success mx-auto mb-4">
        <CheckCircle size={32} />
      </div>
      <h3 className="text-xl font-bold text-white">Invitation Sent!</h3>
      <p className="text-slate-400 mt-2">We have sent a secure link to {form.email}.<br/>Once they sign up, they will automatically be linked to this petition.</p>
      <button onClick={() => setSent(false)} className="mt-6 text-primary-400 font-bold hover:underline">SEND TO ANOTHER ATTORNEY</button>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-primary-600/20 flex items-center justify-center text-primary-400">
          <Mail size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Step 7: Attorney Invitation</h3>
          <p className="text-slate-400 text-sm">Assign a legal professional to review your filing</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="label">Attorney Full Name</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input required className="input pl-9" placeholder="Sarah Jenkins" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="label">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input required type="email" className="input pl-9" placeholder="sarah@lawfirm.com" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
          </div>
        </div>
        <div>
          <label className="label">Law Firm Name (Optional)</label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input className="input pl-9" placeholder="Global Legal Associates" value={form.firm} onChange={(e) => setForm({...form, firm: e.target.value})} />
          </div>
        </div>
        
        <div className="pt-4">
          <button type="submit" disabled={loading} className="btn-primary w-full justify-center shadow-glow">
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            {loading ? 'Sending Invitation...' : 'Send Invitation'}
          </button>
        </div>
      </form>

      <div className="bg-white/5 p-4 rounded-xl border border-white/10 mt-6">
        <p className="text-xs text-slate-500 leading-relaxed italic">
          Note: If the attorney already has a PetitionAI account, they will see this case in their dashboard immediately. 
          If not, they will be prompted to create an account first.
        </p>
      </div>
    </div>
  );
}
