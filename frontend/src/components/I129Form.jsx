import { useState } from 'react';
import { 
  Building2, User, Briefcase, Globe, 
  ShieldCheck, Mail, CreditCard, FileText, 
  CheckCircle, ChevronRight, ChevronLeft,
  Loader2, Plus, Info, MessageSquare,
  Building, MapPin, Phone, Hash, DollarSign
} from 'lucide-react';

export default function I129Form({ step, formData, fieldComments, onInputChange, onAddFieldComment, onNext, onPrev, loading, user }) {
  
  const FieldComment = ({ path }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [text, setText] = useState('');
    const thread = fieldComments?.find(f => f.fieldPath === path);
    const hasComments = thread?.threads?.length > 0;

    return (
      <div className="relative inline-block ml-2 group">
        <button 
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`p-1 rounded-full transition-all ${hasComments ? 'text-accent bg-accent/10' : 'text-slate-600 hover:text-slate-400'}`}
        >
          <MessageSquare size={14} />
          {hasComments && <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent rounded-full animate-pulse" />}
        </button>

        {isOpen && (
          <div className="absolute left-0 bottom-full mb-2 w-72 bg-dark-800 border border-white/10 rounded-xl shadow-2xl z-50 p-4 space-y-3 animate-slide-up">
            <div className="flex justify-between items-center border-b border-white/5 pb-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Review Thread</span>
              <button onClick={() => setIsOpen(false)} className="text-slate-600 hover:text-white"><Plus className="rotate-45" size={14}/></button>
            </div>
            
            <div className="max-h-[150px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {thread?.threads.map((t, i) => (
                <div key={i} className={`p-2 rounded-lg text-xs ${t.author?.role === 'attorney' ? 'bg-primary-900/20 border border-primary-500/20' : 'bg-white/5'}`}>
                  <div className="flex justify-between mb-1">
                    <span className="font-bold text-primary-400">{t.author?.name}</span>
                    <span className="text-[9px] text-slate-600">{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-300">{t.text}</p>
                </div>
              ))}
              {!hasComments && <p className="text-[10px] text-slate-600 italic">No notes for this field yet.</p>}
            </div>

            <div className="pt-2 flex gap-2">
              <input 
                className="input text-[10px] h-8 bg-dark-900" 
                placeholder="Reply..." 
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && text.trim()) {
                    onAddFieldComment(path, text);
                    setText('');
                  }
                }}
              />
              <button 
                onClick={() => { if(text.trim()){ onAddFieldComment(path, text); setText(''); } }}
                className="btn-primary p-1 rounded-lg shrink-0"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  const renderStepContent = (stepIndex) => {
    switch(stepIndex) {
      case 1:
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-6">Step 1: Basic Petition Info</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">Petition Type <FieldComment path="type" /></label>
                <select name="type" className="input" value={formData.type || 'H1B'} onChange={onInputChange}>
                  <option value="H1B">H-1B (Specialty Occupation)</option>
                  <option value="L1">L-1 (Intracompany Transferee)</option>
                  <option value="O1">O-1 (Extraordinary Ability)</option>
                </select>
              </div>
              <div>
                <label className="label">Basis for Classification <FieldComment path="petitionReason" /></label>
                <select name="petitionReason" className="input" value={formData.petitionReason || 'New'} onChange={onInputChange}>
                  <option value="New">New Employment</option>
                  <option value="Extension">Extension of Stay</option>
                  <option value="Amendment">Amendment of Petition</option>
                </select>
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-6">Step 2: Petitioner (Employer) Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="label">Company Name <FieldComment path="petitionerInfo.companyName" /></label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input name="petitionerInfo.companyName" className="input pl-9" value={formData.petitionerInfo?.companyName || ''} onChange={onInputChange} placeholder="Google LLC" />
                </div>
              </div>
              <div>
                <label className="label">EIN (Federal Tax ID) <FieldComment path="petitionerInfo.ein" /></label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input name="petitionerInfo.ein" className="input pl-9" value={formData.petitionerInfo?.ein || ''} onChange={onInputChange} placeholder="00-0000000" />
                </div>
              </div>
              <div>
                <label className="label">Contact Phone</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input name="petitionerInfo.phone" className="input pl-9" value={formData.petitionerInfo?.phone || ''} onChange={onInputChange} />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="label">Business Address</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input name="petitionerInfo.address" className="input pl-9" value={formData.petitionerInfo?.address || ''} onChange={onInputChange} />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-6">Step 3: Beneficiary (Employee) Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="label">First Name <FieldComment path="beneficiaryInfo.firstName" /></label>
                <input name="beneficiaryInfo.firstName" className="input" value={formData.beneficiaryInfo?.firstName || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Last Name <FieldComment path="beneficiaryInfo.lastName" /></label>
                <input name="beneficiaryInfo.lastName" className="input" value={formData.beneficiaryInfo?.lastName || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Country of Birth</label>
                <input name="beneficiaryInfo.countryOfBirth" className="input" value={formData.beneficiaryInfo?.countryOfBirth || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Country of Citizenship</label>
                <input name="beneficiaryInfo.citizenship" className="input" value={formData.beneficiaryInfo?.citizenship || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Passport Number</label>
                <input name="beneficiaryInfo.passportNumber" className="input" value={formData.beneficiaryInfo?.passportNumber || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Current US Status (if any)</label>
                <select name="beneficiaryInfo.currentUSStatus" className="input" value={formData.beneficiaryInfo?.currentUSStatus || 'None'} onChange={onInputChange}>
                  <option value="None">None (Outside US)</option>
                  <option value="F1">F-1 Student</option>
                  <option value="H1B">H-1B Worker</option>
                  <option value="B1/B2">Visitor</option>
                </select>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6 animate-fade-in">
            <h3 className="text-xl font-bold text-white mb-6">Step 4: Job Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="label">Job Title <FieldComment path="jobInfo.title" /></label>
                <input name="jobInfo.title" className="input" value={formData.jobInfo?.title || ''} onChange={onInputChange} placeholder="Software Engineer" />
              </div>
              <div>
                <label className="label">Annual Salary ($) <FieldComment path="jobInfo.salary" /></label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input type="number" name="jobInfo.salary" className="input pl-9" value={formData.jobInfo?.salary || ''} onChange={onInputChange} />
                </div>
              </div>
              <div>
                <label className="label">SOC Code (Occupational Code)</label>
                <input name="jobInfo.socCode" className="input" value={formData.jobInfo?.socCode || ''} onChange={onInputChange} placeholder="15-1132" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Job Description <FieldComment path="jobInfo.description" /></label>
                <textarea name="jobInfo.description" className="input min-h-[100px]" value={formData.jobInfo?.description || ''} onChange={onInputChange} />
              </div>
              <div>
                <label className="label">Min. Education Required</label>
                <select name="jobInfo.minEducation" className="input" value={formData.jobInfo?.minEducation || 'Bachelors'} onChange={onInputChange}>
                  <option value="Bachelors">Bachelors Degree</option>
                  <option value="Masters">Masters Degree</option>
                  <option value="PhD">Doctorate</option>
                </select>
              </div>
              <div className="flex items-center gap-4 mt-8">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="jobInfo.isSupervisory" checked={formData.jobInfo?.isSupervisory || false} onChange={(e) => onInputChange({ target: { name: e.target.name, value: e.target.checked }})} className="w-4 h-4 rounded border-white/10 bg-white/5" />
                  <span className="text-sm text-slate-300">Supervisory Role</span>
                </label>
              </div>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6 animate-fade-in text-center py-8">
             <div className="w-16 h-16 rounded-full bg-primary-600/20 flex items-center justify-center text-primary-400 mx-auto mb-4">
                <ShieldCheck size={32} />
             </div>
             <h3 className="text-xl font-bold text-white">Step 5: Visa Details</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                <div>
                  <label className="label">Proposed Start Date <FieldComment path="visaDetails.startDate" /></label>
                  <input type="date" name="visaDetails.startDate" className="input" value={formData.visaDetails?.startDate || ''} onChange={onInputChange} />
                </div>
                <div>
                  <label className="label">Proposed End Date <FieldComment path="visaDetails.endDate" /></label>
                  <input type="date" name="visaDetails.endDate" className="input" value={formData.visaDetails?.endDate || ''} onChange={onInputChange} />
                </div>
                <div className="flex items-center gap-6">
                   <label className="flex items-center gap-2">
                     <input type="radio" name="visaDetails.isFullTime" checked={formData.visaDetails?.isFullTime === true} onChange={() => onInputChange({ target: { name: 'visaDetails.isFullTime', value: true }})} />
                     <span className="text-sm">Full Time</span>
                   </label>
                   <label className="flex items-center gap-2">
                     <input type="radio" name="visaDetails.isFullTime" checked={formData.visaDetails?.isFullTime === false} onChange={() => onInputChange({ target: { name: 'visaDetails.isFullTime', value: false }})} />
                     <span className="text-sm">Part Time</span>
                   </label>
                </div>
             </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-6 animate-fade-in">
             <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center text-accent">
                   <ShieldCheck size={24} />
                </div>
                <div>
                   <h3 className="text-xl font-bold text-white">Step 6: Export Control Compliance</h3>
                   <p className="text-slate-400 text-sm">USCIS Form I-129 Part 6</p>
                </div>
             </div>
             
             <div className="card p-6 border-white/5 bg-white/5 space-y-6">
                <div className="space-y-4">
                   <p className="text-sm text-white font-semibold">1. Does the employee require access to technology or technical data controlled under EAR/ITAR?</p>
                   <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input type="radio" name="exportCompliance.controlledTechnology" checked={formData.exportCompliance?.controlledTechnology === true} onChange={() => onInputChange({ target: { name: 'exportCompliance.controlledTechnology', value: true }})} />
                         <span className="text-sm">Yes</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input type="radio" name="exportCompliance.controlledTechnology" checked={formData.exportCompliance?.controlledTechnology === false} onChange={() => onInputChange({ target: { name: 'exportCompliance.controlledTechnology', value: false }})} />
                         <span className="text-sm">No</span>
                      </label>
                   </div>
                </div>

                <div className="space-y-4">
                   <p className="text-sm text-white font-semibold">2. Is a license required from the Dept. of Commerce or Dept. of State for this access?</p>
                   <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input type="radio" name="exportCompliance.licenseRequired" checked={formData.exportCompliance?.licenseRequired === true} onChange={() => onInputChange({ target: { name: 'exportCompliance.licenseRequired', value: true }})} />
                         <span className="text-sm">Yes</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                         <input type="radio" name="exportCompliance.licenseRequired" checked={formData.exportCompliance?.licenseRequired === false} onChange={() => onInputChange({ target: { name: 'exportCompliance.licenseRequired', value: false }})} />
                         <span className="text-sm">No</span>
                      </label>
                   </div>
                </div>
             </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (step === 'all') {
    return (
      <div className="space-y-12">
        {[1, 2, 3, 4, 5, 6].map(s => (
          <div key={s} className="pb-8 border-b border-white/5 last:border-0">
            {renderStepContent(s)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {renderStepContent(step)}
      
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-white/10">
        <button onClick={onPrev} disabled={step === 1 || loading} className="btn-secondary disabled:opacity-0">
          <ChevronLeft size={18} /> Previous
        </button>
        <button onClick={onNext} disabled={loading} className="btn-primary">
          {loading ? <Loader2 size={18} className="animate-spin" /> : step === 10 ? 'Finish' : 'Continue'}
          {!loading && step < 10 && <ChevronRight size={18} />}
        </button>
      </div>
    </div>
  );
}
