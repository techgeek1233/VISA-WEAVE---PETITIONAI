import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  fetchPetitionById, fetchDocuments, uploadDocument, deleteDocument, 
  aiSuggestFields, createPetition, updatePetitionStep, addComment 
} from '../services/api';
import { 
  FileText, CheckCircle, Clock, AlertCircle, 
  Upload, Trash2, Send, ChevronRight, ChevronLeft,
  Loader2, Plus, Info, MessageSquare, Briefcase,
  ExternalLink, Download, ShieldCheck, Mail, CreditCard
} from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/useAuthStore';
import I129Form from '../components/I129Form';
import AttorneyInvite from '../components/AttorneyInvite';
import PaymentStep from '../components/PaymentStep';

const steps = [
  { id: 1, title: 'Basic Info', desc: 'Classification' },
  { id: 2, title: 'Employer', desc: 'Petitioner Info' },
  { id: 3, title: 'Employee', desc: 'Beneficiary Info' },
  { id: 4, title: 'Job Info', desc: 'USCIS Focus' },
  { id: 5, title: 'Visa Details', desc: 'Dates & Status' },
  { id: 6, title: 'Compliance', desc: 'Export Part 6' },
  { id: 7, title: 'Attorney', desc: 'Invite System' },
  { id: 8, title: 'Documents', desc: 'Evidence' },
  { id: 9, title: 'Review', desc: 'Final Check' },
  { id: 10, title: 'Payment', desc: 'Submit & PDF' },
];

export default function PetitionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [petition, setPetition] = useState(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [documents, setDocuments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [isNew, setIsNew] = useState(id === 'new');
  const [newComment, setNewComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const isAttorneyView = user?.role === 'attorney' || user?.role === 'admin';

  useEffect(() => {
    if (id !== 'new') {
      setIsNew(false);
      loadData();
    } else {
      setIsNew(true);
      setLoading(false);
      setFormData({ type: 'H1B', petitionReason: 'New' });
    }
  }, [id]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchPetitionById(id);
      setPetition(res.data);
      setFormData(res.data.formData || {});
      setStep(res.data.currentStep || 1);
      
      const docRes = await fetchDocuments(id);
      setDocuments(docRes.data);
    } catch (err) {
      toast.error('Failed to load petition');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleNext = async () => {
    if (step === 10) return;
    
    setSaveLoading(true);
    try {
      if (isNew) {
        const res = await createPetition({ 
          title: formData.title || `${formData.type || 'H1B'} Petition`, 
          type: formData.type || 'H1B',
          formData,
          currentStep: 2
        });
        navigate(`/petitions/${res.data._id}`, { replace: true });
      } else {
        await updatePetitionStep(id, { step: step + 1, formData });
        setStep(step + 1);
      }
    } catch (err) {
      toast.error('Failed to save progress');
    } finally {
      setSaveLoading(false);
    }
  };

  const handlePrev = () => setStep(prev => Math.max(1, prev - 1));

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentLoading(true);
    try {
      await addComment(id, { comment: newComment });
      setNewComment('');
      toast.success('Comment added');
      loadData(); // Refresh to show new comment
    } catch (err) {
      toast.error('Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const handleAddFieldComment = async (fieldPath, comment) => {
    try {
      await addComment(id, { fieldPath, comment });
      toast.success('Note added to field');
      loadData();
    } catch (err) {
      toast.error('Failed to add note');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 size={32} className="animate-spin text-primary-400" />
    </div>
  );

  return (
    <div className="space-y-6 animate-slide-up pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/petitions')} className="btn-secondary p-2">
            <ChevronLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-white">{isNew ? 'New I-129 Filing' : petition?.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className={`badge ${petition?.status === 'Draft' ? 'bg-slate-500/20 text-slate-300' : 'bg-primary-500/20 text-primary-400'}`}>
                {isNew ? 'New Draft' : petition?.status}
              </span>
              {!isNew && <span className="text-xs text-slate-500 font-mono">ID: {id.slice(-8).toUpperCase()}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Stepper HUD (Hidden for Attorneys as they see all steps at once) */}
      {!isAttorneyView && (
        <div className="card p-6 flex items-center justify-between overflow-x-auto gap-8 no-scrollbar">
          {steps.map((s) => (
          <div key={s.id} className="flex items-center gap-3 shrink-0">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300
              ${step === s.id ? 'bg-primary-600 text-white shadow-glow rotate-12' : 
                step > s.id ? 'bg-success/20 text-success border border-success/30' : 
                'bg-white/5 text-slate-600 border border-white/5'}`}>
              {step > s.id ? <CheckCircle size={18} /> : s.id}
            </div>
            <div className="hidden sm:block">
              <p className={`text-xs font-bold uppercase tracking-wider ${step === s.id ? 'text-white' : 'text-slate-600'}`}>{s.title}</p>
              <p className="text-[10px] text-slate-700">{s.desc}</p>
            </div>
            {s.id < 10 && <div className="h-[1px] w-4 bg-white/5 mx-2" />}
          </div>
        ))}
      </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3">
          <div className="card p-8 min-h-[500px] flex flex-col justify-between">
            {isAttorneyView ? (
              <div className="space-y-12 animate-fade-in">
                <I129Form 
                  step="all" 
                  formData={formData} 
                  fieldComments={petition?.fieldComments || []}
                  onInputChange={handleInputChange} 
                  onAddFieldComment={handleAddFieldComment}
                  user={user}
                />
                
                <div className="pt-8 border-t border-white/10 space-y-6">
                  <h3 className="text-xl font-bold text-white flex items-center gap-2"><FileText className="text-accent" /> Documents (Evidence)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map(doc => (
                      <div key={doc._id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                        <FileText className="text-primary-400" size={24} />
                        <div className="flex-1 truncate">
                          <p className="text-sm font-bold text-white truncate">{doc.originalName}</p>
                          <p className="text-[10px] text-slate-500 uppercase">{doc.aiClassification}</p>
                        </div>
                      </div>
                    ))}
                    {documents.length === 0 && <p className="text-slate-500 text-sm">No documents uploaded yet.</p>}
                  </div>
                </div>

                <div className="pt-8 border-t border-white/10 space-y-6">
                   <h3 className="text-xl font-bold text-white flex items-center gap-2"><CheckCircle className="text-success" /> Status & Payment</h3>
                   <div className="flex gap-4">
                     <span className="badge bg-white/10 text-white border border-white/20">Payment: {petition?.paymentStatus || 'Pending'}</span>
                     <span className="badge bg-primary-500/20 text-primary-400 border border-primary-500/30">Status: {petition?.status}</span>
                   </div>
                </div>
              </div>
            ) : step <= 6 ? (
              <I129Form 
                step={step} 
                formData={formData} 
                fieldComments={petition?.fieldComments || []}
                onInputChange={handleInputChange} 
                onAddFieldComment={handleAddFieldComment}
                onNext={handleNext} 
                onPrev={handlePrev}
                loading={saveLoading}
                user={user}
              />
            ) : step === 7 ? (
              <AttorneyInvite 
                petitionId={id} 
                onComplete={() => handleNext()} 
              />
            ) : step === 8 ? (
              <div className="space-y-6">
                 <div className="flex items-center justify-between">
                   <h3 className="text-xl font-bold text-white">Step 8: Document Upload</h3>
                   <label className="btn-primary cursor-pointer">
                     <Upload size={18} /> {uploading ? 'Uploading...' : 'Upload Evidence'}
                     <input type="file" className="hidden" onChange={async (e) => {
                       const file = e.target.files[0];
                       if (!file) return;
                       const payload = new FormData();
                       payload.append('file', file);
                       payload.append('petitionId', id);
                       setUploading(true);
                       try {
                         await uploadDocument(payload);
                         loadData();
                       } finally { setUploading(false); }
                     }} />
                   </label>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {documents.map(doc => (
                      <div key={doc._id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/10">
                        <FileText className="text-primary-400" size={24} />
                        <div className="flex-1 truncate">
                          <p className="text-sm font-bold text-white truncate">{doc.originalName}</p>
                          <p className="text-[10px] text-slate-500 uppercase">{doc.aiClassification}</p>
                        </div>
                      </div>
                    ))}
                 </div>
                 <div className="flex justify-between pt-10 border-t border-white/10">
                    <button onClick={handlePrev} className="btn-secondary"><ChevronLeft size={18}/> Previous</button>
                    <button onClick={handleNext} className="btn-primary">Continue <ChevronRight size={18}/></button>
                 </div>
              </div>
            ) : step === 9 ? (
              <div className="space-y-6">
                 <h3 className="text-xl font-bold text-white">Step 9: Final Review</h3>
                 <div className="space-y-4">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                       <p className="text-xs text-slate-500 uppercase font-bold mb-2">Petitioner</p>
                       <p className="text-white font-bold">{formData.petitionerInfo?.companyName || 'N/A'}</p>
                       <p className="text-slate-400 text-sm">{formData.petitionerInfo?.address || 'N/A'}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                       <p className="text-xs text-slate-500 uppercase font-bold mb-2">Beneficiary</p>
                       <p className="text-white font-bold">{formData.beneficiaryInfo?.firstName} {formData.beneficiaryInfo?.lastName}</p>
                       <p className="text-slate-400 text-sm">Nationality: {formData.beneficiaryInfo?.citizenship || 'N/A'}</p>
                    </div>
                 </div>
                 <div className="flex justify-between pt-10 border-t border-white/10">
                    <button onClick={handlePrev} className="btn-secondary"><ChevronLeft size={18}/> Previous</button>
                    <button onClick={handleNext} className="btn-primary">Confirm & Proceed to Payment <CreditCard size={18}/></button>
                 </div>
              </div>
            ) : (
              <PaymentStep petitionId={id} onComplete={() => loadData()} />
            )}
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* USCIS Checklist */}
          <div className="card p-6 bg-primary-600/10 border-primary-500/20">
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <Info size={16} className="text-primary-400" /> USCIS Checklist
            </h4>
            <ul className="space-y-3">
              {[
                { label: 'Employer EIN verified', checked: !!formData.petitionerInfo?.ein },
                { label: 'Beneficiary passport', checked: !!formData.beneficiaryInfo?.passportNumber },
                { label: 'SOC Code attached', checked: !!formData.jobInfo?.socCode },
                { label: 'Compliance Part 6', checked: step > 6 },
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-xs">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center ${item.checked ? 'bg-success text-white' : 'bg-white/5 text-slate-700'}`}>
                    <CheckCircle size={10} />
                  </div>
                  <span className={item.checked ? 'text-slate-300' : 'text-slate-600'}>{item.label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Review Comments Section */}
          <div className="card p-6 border-white/5 bg-white/5 space-y-4">
            <h4 className="font-bold text-white flex items-center gap-2">
              <MessageSquare size={16} className="text-accent" /> Review Notes
            </h4>
            
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {petition?.fieldComments?.length > 0 ? (
                petition.fieldComments.map((fc, i) => (
                  <div key={i} className="space-y-2">
                    <p className="text-[10px] font-bold text-accent uppercase tracking-widest">{fc.fieldPath === 'general' ? 'General Notes' : `Field: ${fc.fieldPath}`}</p>
                    {fc.threads.map((t, j) => (
                      <div key={j} className={`p-3 rounded-lg border space-y-1 ${t.author?.role === 'attorney' ? 'bg-primary-900/20 border-primary-500/20' : 'bg-white/5 border-white/10'}`}>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-primary-400 uppercase tracking-tighter">
                            {t.author?.name} ({t.author?.role})
                          </span>
                          <span className="text-[9px] text-slate-600">
                            {new Date(t.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">{t.text}</p>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-600 italic">No notes added to any fields.</p>
              )}
            </div>

            {(user.role === 'attorney' || user.role === 'admin') && (
              <form onSubmit={handleAddComment} className="pt-4 border-t border-white/10 space-y-2">
                <textarea 
                  className="input text-xs min-h-[60px]" 
                  placeholder="Add a review note..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                />
                <button 
                  type="submit" 
                  disabled={commentLoading}
                  className="btn-primary w-full py-2 text-xs"
                >
                  {commentLoading ? <Loader2 size={14} className="animate-spin" /> : 'Post Comment'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
