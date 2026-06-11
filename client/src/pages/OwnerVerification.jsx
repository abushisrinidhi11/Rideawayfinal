import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Upload, ShieldCheck, ArrowLeft, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ImageUploader from '../components/ImageUploader';

export default function OwnerVerification() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState({ license: '', aadhaar: '', rc: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!docs.license || !docs.aadhaar || !docs.rc) { toast.error('Please upload all documents'); return; }
    setSubmitting(true);
    try {
      await api.post('/auth/verify', docs);
      toast.success('Verification documents submitted!');
      navigate('/owner');
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#2563EB] mb-6 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-6">
            <ShieldCheck className="w-8 h-8 text-[#2563EB]" />
            <h1 className="text-2xl font-bold text-[#0F172A]">Owner Verification</h1>
          </div>
          <p className="text-gray-500 mb-6">Upload your documents to become a verified owner on RideAway.</p>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 space-y-6">
            {[
              { key: 'license', label: 'Driving License', desc: 'Front side of your valid driving license' },
              { key: 'aadhaar', label: 'Aadhaar Card', desc: 'Front side of your Aadhaar card' },
              { key: 'rc', label: 'Vehicle RC', desc: 'Registration Certificate of your vehicle' },
            ].map((doc) => (
              <div key={doc.key}>
                <label className="block text-sm font-medium text-[#0F172A] mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2563EB]" /> {doc.label}
                </label>
                <p className="text-xs text-gray-500 mb-2">{doc.desc}</p>
                {docs[doc.key] ? (
                  <div className="relative inline-block">
                    <img src={docs[doc.key]} alt={doc.label} className="w-32 h-20 object-cover rounded-lg border" />
                    <button type="button" onClick={() => setDocs({ ...docs, [doc.key]: '' })} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">×</button>
                  </div>
                ) : (
                  <ImageUploader folder={`/car-rental/verification/${doc.key}`} onUpload={(url) => setDocs({ ...docs, [doc.key]: url })} />
                )}
              </div>
            ))}
            <button type="submit" disabled={submitting} className="w-full bg-[#2563EB] text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50">
              <ShieldCheck className="w-4 h-4" /> {submitting ? 'Submitting...' : 'Submit for Verification'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
