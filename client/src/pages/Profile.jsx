import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ImageUploader from '../components/ImageUploader';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { User, Save, Mail, Phone, Shield, Edit2, X } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import Card from '../components/Card';
import Container from '../components/Container';

const Profile = () => {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', avatar: '' });
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '' });
    }
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put('/auth/profile', form);
      login({ ...user, ...res.data });
      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '' });
    setIsEditing(false);
  };

  if (!user) return (
    <Container className="py-8">
      <div className="text-center text-gray-500 dark:text-gray-400">Please login to view your profile</div>
    </Container>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <Container>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Profile</h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                {isEditing ? 'Edit your account information' : 'Manage your account information'}
              </p>
            </div>
            {!isEditing && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition w-fit"
              >
                <Edit2 className="w-4 h-4" />
                Edit Profile
              </motion.button>
            )}
          </div>

          <Card variant="default" padding="p-6 md:p-8" className="max-w-2xl">
            {/* Avatar Section */}
            <div className="flex flex-col items-center mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 100 }}
              >
                {form.avatar ? (
                  <img
                    src={form.avatar}
                    alt="avatar"
                    className="w-28 h-28 rounded-full object-cover mb-4 border-4 border-blue-100 dark:border-blue-900/30 shadow-lg"
                  />
                ) : (
                  <div className="w-28 h-28 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 flex items-center justify-center mb-4 border-4 border-blue-100 dark:border-blue-900/30">
                    <User className="w-12 h-12 text-blue-600 dark:text-blue-400" />
                  </div>
                )}
              </motion.div>
              {isEditing && (
                <>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Upload a profile picture</p>
                  <div className="w-full max-w-xs">
                    <ImageUploader
                      folder="/car-rental/avatars"
                      onUpload={(url) => setForm({ ...form, avatar: url })}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Form Fields */}
            <div className="space-y-5">
              <Input
                type="text"
                name="name"
                label="Full Name"
                placeholder="Your full name"
                value={form.name}
                onChange={handleChange}
                disabled={!isEditing}
                icon={User}
              />

              <Input
                type="tel"
                name="phone"
                label="Phone Number"
                placeholder="+1 234 567 890"
                value={form.phone}
                onChange={handleChange}
                disabled={!isEditing}
                icon={Phone}
              />

              <Input
                type="email"
                label="Email Address"
                placeholder="your@email.com"
                value={user.email}
                disabled
                icon={Mail}
                helperText="Email cannot be changed"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Account Role</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                  <input
                    type="text"
                    value={user.role || 'renter'}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-lg font-family-inherit transition-all duration-200 bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 placeholder:text-gray-400 dark:placeholder:text-gray-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none capitalize"
                  />
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Your account role cannot be changed</p>
              </div>

              {isEditing && (
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    loading={saving}
                    onClick={handleSave}
                    className="flex-1"
                  >
                    {!saving && <Save className="w-4 h-4" />}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex-1"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </Container>
    </div>
  );
};

export default Profile;
