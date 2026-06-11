import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Smartphone, ArrowRight, KeyRound, Mail, ArrowLeft } from 'lucide-react';
import FloatingOrbs from '../components/FloatingOrbs';
import TextReveal from '../components/TextReveal';

const OTPLogin = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const sendOTP = async () => {
    if (!email) { toast.error('Please enter your email'); return; }
    setLoading(true);
    try {
      await api.post('/otp/send', { email });
      toast.success('OTP sent! Please check your email.');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const verifyOTP = async () => {
    if (!otp || otp.length < 6) { toast.error('Please enter the 6-digit OTP'); return; }
    setLoading(true);
    try {
      const res = await api.post('/otp/verify', { email, otp });
      
      if (!res.data.token) {
        toast.error('No token received from server');
        return;
      }
      
      login(res.data);
      toast.success('Logged in successfully');
      const role = res.data.role || 'renter';
      
      setTimeout(() => {
        if (role === 'admin') navigate('/admin');
        else if (role === 'owner') navigate('/owner');
        else navigate('/dashboard');
      }, 100);
    } catch (err) {
      console.error('OTP verify error:', err);
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-[#0B1120]">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1920')] bg-cover bg-center" />
        <FloatingOrbs />
        <div className="relative z-10 text-white text-center px-12">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30"
          >
            <Smartphone className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-4xl font-extrabold mb-4">
            <TextReveal text="OTP Login" delay={0.1} tag="span" />
          </h2>
          <p className="text-lg text-gray-400 max-w-md mx-auto">Quick and secure login with a one-time password sent to your email.</p>
        </div>
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }} className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#0F172A] dark:text-white mb-2">{step === 1 ? 'OTP Login' : 'Verify OTP'}</h2>
            <p className="text-gray-500 dark:text-gray-400">{step === 1 ? 'Enter your email to receive a one-time password' : `Enter the 6-digit code sent to ${email}`}</p>
          </div>

          {step === 1 ? (
            <form onSubmit={(e) => { e.preventDefault(); sendOTP(); }} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] dark:text-gray-200 mb-1.5">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800/50 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A]" placeholder="you@example.com" />
                </div>
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: '0 10px 40px -10px rgba(37, 99, 235, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Sending...' : <><ArrowRight className="w-4 h-4" /> Send OTP</>}
              </motion.button>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); verifyOTP(); }} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#0F172A] dark:text-gray-200 mb-1.5">Enter OTP</label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} required className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 dark:bg-gray-800/50 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-[#0F172A] text-center text-xl tracking-[0.5em]" placeholder="------" />
                </div>
                <p className="text-xs text-gray-400 mt-2">Code expires in 5 minutes</p>
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02, boxShadow: '0 10px 40px -10px rgba(37, 99, 235, 0.4)' }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : <><KeyRound className="w-4 h-4" /> Verify & Login</>}
              </motion.button>
              <button type="button" onClick={() => setStep(1)} className="w-full flex items-center justify-center gap-1 text-sm text-[#2563EB] hover:underline">
                <ArrowLeft className="w-3 h-3" /> Change email
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <Link to="/login" className="text-[#2563EB] font-medium hover:underline">Login with password</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default OTPLogin;
