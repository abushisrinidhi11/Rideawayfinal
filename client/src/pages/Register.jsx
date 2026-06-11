import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Car, User, Eye, EyeOff, Lock, Mail, Phone, ArrowRight } from 'lucide-react';
import FloatingOrbs from '../components/FloatingOrbs';
import TextReveal from '../components/TextReveal';
import Button from '../components/Button';
import Input from '../components/Input';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'renter' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { confirmPassword, ...payload } = form;
      const res = await api.post('/auth/register', payload);
      login(res.data);
      const role = res.data.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'owner') navigate('/owner');
      else navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message;
      const status = err.response?.status;
      if (!err.response) {
        setError('Cannot connect to server. Please make sure the backend is running on port 5000.');
      } else if (status === 400 && msg) {
        setError(msg);
      } else if (status === 500) {
        setError('Server error. Please try again later.');
      } else {
        setError(msg || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      <div className="hidden lg:flex lg:w-1/2 bg-[#0F172A] items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1920')] bg-cover bg-center" />
        <FloatingOrbs />
        <div className="relative z-10 text-white text-center px-12">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-[#2563EB] to-[#8B5CF6] rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/30"
          >
            <Car className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-4xl font-extrabold mb-4">
            <TextReveal text="Join RideAway" delay={0.1} tag="span" />
          </h2>
          <p className="text-lg text-gray-400 max-w-md mx-auto">Rent vehicles or list your own. Start your journey today.</p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }} className="w-full max-w-md">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-[#0F172A] dark:text-white mb-2">Create Account</h2>
            <p className="text-gray-500 dark:text-gray-400">Get started with RideAway</p>
          </div>

          {/* Role Tabs */}
          <div className="flex bg-gray-100 dark:bg-gray-800/60 rounded-lg p-1 mb-6">
            {[{ key: 'renter', label: 'Renter' }, { key: 'owner', label: 'Owner' }].map((tab) => (
              <button key={tab.key} onClick={() => setForm({ ...form, role: tab.key })} className={`flex-1 py-2 text-sm font-medium rounded-md transition ${form.role === tab.key ? 'bg-white dark:bg-gray-700 text-[#2563EB] shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'}`}>
                {tab.label}
              </button>
            ))}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-4 rounded-lg mb-4 border border-red-200 dark:border-red-800/40"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="text"
              name="name"
              label="Full Name"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange}
              icon={User}
              required
            />

            <Input
              type="email"
              name="email"
              label="Email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              icon={Mail}
              required
            />

            <Input
              type="tel"
              name="phone"
              label="Phone"
              placeholder="+1 234 567 890"
              value={form.phone}
              onChange={handleChange}
              icon={Phone}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-white dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              className="w-full"
            >
              {!loading && <ArrowRight className="w-4 h-4" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-sm text-center mt-6 text-gray-500">Already have an account? <Link to="/login" className="text-[#2563EB] font-medium hover:underline">Log In</Link></p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
