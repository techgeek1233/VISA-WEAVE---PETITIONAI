import { useState } from 'react';
import { CreditCard, CheckCircle, Download, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { processPayment } from '../services/api';

export default function PaymentStep({ petitionId, onComplete }) {
  const [loading, setLoading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);

  const handlePay = async () => {
    setLoading(true);
    try {
      const { data } = await processPayment(petitionId);
      toast.success('Payment successful! Your I-129 PDF is ready.');
      setPaid(true);
      setPdfUrl(data.pdfUrl);
      if (onComplete) onComplete(data);
    } catch (err) {
      toast.error('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (paid) return (
    <div className="text-center py-10 animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-success/20 flex items-center justify-center text-success mx-auto mb-6 border-4 border-success/10">
        <CheckCircle size={40} />
      </div>
      <h3 className="text-2xl font-bold text-white">Filing Complete!</h3>
      <p className="text-slate-400 mt-2 max-w-md mx-auto">
        Your payment has been processed and the petition has been officially submitted.
      </p>
      
      <div className="mt-8 flex flex-col items-center gap-4">
        <a 
          href={`http://localhost:5000${pdfUrl}`} 
          target="_blank" 
          rel="noreferrer"
          className="btn-primary px-8 py-3 text-lg shadow-glow-lg"
        >
          <Download size={20} /> DOWNLOAD FINAL I-129 PDF
        </a>
        <p className="text-xs text-slate-500">A copy has also been sent to your registered email.</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-success/20 flex items-center justify-center text-success">
          <CreditCard size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Step 10: Final Payment & Submission</h3>
          <p className="text-slate-400 text-sm">USCIS Filing Fee & Platform Processing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="card p-6 border-white/5 bg-white/5">
            <h4 className="text-sm font-bold text-slate-300 uppercase tracking-widest mb-4">Summary of Fees</h4>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">I-129 Filing Fee</span>
                <span className="text-white font-mono">$460.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Fraud Prevention & Detection Fee</span>
                <span className="text-white font-mono">$500.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Platform Processing Fee</span>
                <span className="text-white font-mono">$125.00</span>
              </div>
              <div className="pt-3 mt-3 border-t border-white/10 flex justify-between">
                <span className="font-bold text-white">Total Amount</span>
                <span className="font-bold text-primary-400 font-mono text-lg">$1,085.00</span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-primary-600/10 border border-primary-500/20">
             <ShieldCheck className="text-primary-400 shrink-0" size={20} />
             <p className="text-xs text-slate-300 leading-relaxed">
               Secure checkout via Razorpay. Your data is encrypted and USCIS compliance is guaranteed.
             </p>
          </div>
        </div>

        <div className="card p-6 bg-gradient-to-br from-dark-800 to-dark-900 border-white/10">
          <h4 className="font-bold text-white mb-6">Payment Method</h4>
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-primary-500 bg-primary-600/10 flex items-center gap-3">
              <CreditCard size={20} className="text-primary-400" />
              <div className="flex-1">
                <p className="text-sm font-bold text-white">Credit / Debit Card</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-tighter">Visa, Mastercard, Amex</p>
              </div>
              <CheckCircle size={18} className="text-primary-400" />
            </div>
            <div className="p-4 rounded-xl border border-white/5 bg-white/5 flex items-center gap-3 opacity-50 grayscale cursor-not-allowed">
              <AlertCircle size={20} className="text-slate-600" />
              <p className="text-sm font-bold text-slate-500">Bank Transfer</p>
            </div>
            
            <button 
              onClick={handlePay} 
              disabled={loading}
              className="btn-primary w-full justify-center mt-6 py-4 text-base shadow-glow-lg"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : 'PAY $1,085.00'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
