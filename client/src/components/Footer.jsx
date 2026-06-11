import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car, Mail, Phone, MapPin, ArrowUpRight } from 'lucide-react';

const footerLinks = {
  quick: [
    { label: 'Home', href: '/' },
    { label: 'Browse Vehicles', href: '/cars' },
    { label: 'About Us', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ],
  support: [
    { label: 'Login', href: '/login' },
    { label: 'Register', href: '/register' },
    { label: 'Help Center', href: '/contact' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Privacy Policy', href: '#' },
  ]
};

const contactItems = [
  { icon: Mail, text: 'support@rideaway.com' },
  { icon: Phone, text: '+1 (800) 555-0199' },
  { icon: MapPin, text: '123 Innovation Drive, San Francisco, CA' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } })
};

const Footer = () => {
  return (
    <footer className="relative bg-[#0F172A] text-gray-400 overflow-hidden">
      {/* Wave SVG separator */}
      <div className="absolute top-0 left-0 right-0 -translate-y-[98%]">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0 60L48 55C96 50 192 40 288 35C384 30 480 30 576 33.3C672 37 768 43 864 45C960 47 1056 45 1152 41.7C1248 38 1344 33 1392 30.5L1440 28V60H1392C1344 60 1248 60 1152 60C1056 60 960 60 864 60C768 60 672 60 576 60C480 60 384 60 288 60C192 60 96 60 48 60H0Z" fill="#0F172A"/>
        </svg>
      </div>

      {/* Subtle gradient orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 pt-16 pb-8 relative z-10">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <motion.div custom={0} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <div className="flex items-center gap-2 mb-4">
              <motion.div
                whileHover={{ rotate: [0, -10, 10, -5, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Car className="w-6 h-6 text-[#2563EB]" />
              </motion.div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">RideAway</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-500">Your trusted vehicle rental platform. Find the perfect ride for every journey, or list your vehicle and earn.</p>
          </motion.div>

          {/* Quick Links */}
          <motion.div custom={1} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              {footerLinks.quick.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="group flex items-center gap-1 text-gray-500 hover:text-[#2563EB] transition duration-300">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div custom={2} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Support</h4>
            <ul className="space-y-3 text-sm">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="group flex items-center gap-1 text-gray-500 hover:text-[#2563EB] transition duration-300">
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div custom={3} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-3 text-sm">
              {contactItems.map((item, i) => (
                <li key={i} className="flex items-center gap-2.5 group">
                  <div className="w-8 h-8 rounded-lg bg-gray-800/50 flex items-center justify-center group-hover:bg-[#2563EB]/10 transition duration-300">
                    <item.icon className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <span className="text-gray-500 group-hover:text-gray-300 transition duration-300">{item.text}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-gray-800/60 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-600">&copy; {new Date().getFullYear()} RideAway. All rights reserved.</p>
          <div className="flex items-center gap-4">
            {['Twitter', 'LinkedIn', 'Instagram'].map((social) => (
              <motion.a
                key={social}
                href="#"
                className="text-xs text-gray-600 hover:text-[#2563EB] transition duration-300"
                whileHover={{ y: -2 }}
              >
                {social}
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
