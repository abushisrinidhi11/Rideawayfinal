import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Car, Bell, Heart, Moon, Sun, MessageSquare } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    if (user) {
      api.get('/notifications/unread-count').then(res => setUnreadCount(res.data.count)).catch(() => {});
      api.get('/chats/unread').then(res => setChatUnreadCount(res.data.unreadCount)).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 20);
      if (currentY > lastScrollY && currentY > 100) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      setLastScrollY(currentY);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const getDashboardLink = () => {
    if (!user) return null;
    const role = user.role || 'renter';
    if (role === 'admin') return '/admin';
    if (role === 'owner') return '/owner';
    return '/dashboard';
  };

  const getDashboardLabel = () => {
    if (!user) return null;
    const role = user.role || 'renter';
    if (role === 'admin') return 'Admin';
    if (role === 'owner') return 'Owner Portal';
    return 'Dashboard';
  };

  const navLinks = user ? [
    { label: 'Vehicles', href: '/cars' },
    { label: 'My Bookings', href: '/my-bookings' },
    { label: getDashboardLabel(), href: getDashboardLink() },
    { label: 'Profile', href: '/profile' },
  ] : [
    { label: 'Vehicles', href: '/cars' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const isActive = (href) => location.pathname === href || location.pathname.startsWith(href + '/');

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/80 dark:bg-[#0B1120]/80 backdrop-blur-xl shadow-lg shadow-gray-200/30 dark:shadow-gray-900/30 border-b border-gray-100/50 dark:border-gray-800/50'
          : 'bg-transparent'
      }`}
      animate={{ y: hidden ? -100 : 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-extrabold text-[#0F172A] dark:text-white">
          <motion.div
            whileHover={{ rotate: [0, -10, 10, -5, 0], scale: 1.1 }}
            transition={{ duration: 0.5 }}
          >
            <Car className="w-7 h-7 text-[#2563EB]" />
          </motion.div>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#2563EB] to-[#8B5CF6]">
            RideAway
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-1">
          <div className="flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`relative text-sm font-medium px-3 py-2 rounded-lg transition-all duration-300 group whitespace-nowrap ${
                  isActive(link.href)
                    ? 'text-[#2563EB] bg-blue-50/80'
                    : 'text-gray-600 dark:text-gray-300 hover:text-[#2563EB] hover:bg-gray-50/80 dark:hover:bg-gray-800/50'
                }`}
              >
                {link.label}
                <motion.span
                  className="absolute bottom-0 left-1/2 -translate-x-1/2 h-0.5 bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] rounded-full"
                  initial={false}
                  animate={{ width: isActive(link.href) ? '60%' : '0%' }}
                  transition={{ duration: 0.3 }}
                />
              </Link>
            ))}
          </div>
          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-2" />
          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            {user && (
              <>
                <Link to="/wishlist" className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition"><Heart className="w-5 h-5" /></Link>
                <Link to="/messages" className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition relative">
                  <MessageSquare className="w-5 h-5" />
                  {chatUnreadCount > 0 && <span className="absolute -top-1 -right-1 bg-[#2563EB] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{chatUnreadCount}</span>}
                </Link>
                <div className="relative">
                  <button onClick={() => setNotifOpen(!notifOpen)} className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition relative">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{unreadCount}</span>}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 top-10 w-72 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-3 z-50">
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">Notifications</p>
                      <button onClick={() => { setNotifOpen(false); navigate('/notifications'); }} className="text-xs text-[#2563EB] hover:underline">View all</button>
                    </div>
                  )}
                </div>
                <button onClick={handleLogout} className="text-sm font-medium px-3 py-2 rounded-lg text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition">Logout</button>
              </>
            )}
            {!user && (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium px-3 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:text-[#2563EB] hover:bg-gray-50 dark:hover:bg-gray-800 transition">Login</Link>
                <Link to="/register" className="relative overflow-hidden bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] text-white text-sm font-medium px-4 py-2 rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 group">
                  <span className="relative z-10">Register</span>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Toggle */}
        <motion.button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-[#0F172A] dark:text-white p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
          whileTap={{ scale: 0.9 }}
        >
          <AnimatePresence mode="wait">
            {mobileOpen ? (
              <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X className="w-6 h-6" />
              </motion.div>
            ) : (
              <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Menu className="w-6 h-6" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="md:hidden bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 px-4 py-4 space-y-2 overflow-hidden"
        >
          {navLinks.map((link) => (
            <Link key={link.label} to={link.href} onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-[#2563EB]">{link.label}</Link>
          ))}
          {user && (
            <>
              <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-[#2563EB] flex items-center gap-2"><Heart className="w-4 h-4" /> Wishlist</Link>
              <Link to="/notifications" onClick={() => setMobileOpen(false)} className="block text-sm font-medium text-gray-600 hover:text-[#2563EB] flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</Link>
              <button onClick={handleLogout} className="block text-sm font-medium text-red-500">Logout</button>
            </>
          )}
          {!user && (
            <div className="flex flex-col gap-2 pt-2 border-t">
              <button
                onClick={() => { toggleTheme(); }}
                className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-300 py-2"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-gray-600 dark:text-gray-300 py-2">Login</Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="bg-gradient-to-r from-[#2563EB] to-[#8B5CF6] text-white text-sm font-medium px-4 py-2.5 rounded-xl text-center shadow-lg shadow-blue-500/20">Register</Link>
            </div>
          )}
        </motion.div>
      )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
