import { motion } from 'framer-motion';
import { Shield, Clock, Award, Users, Target, Heart } from 'lucide-react';

const stats = [
  { label: 'Active Renters', value: '15,000+' },
  { label: 'Vehicle Owners', value: '2,500+' },
  { label: 'Cities Covered', value: '45+' },
  { label: 'Successful Trips', value: '120,000+' },
];

const team = [
  { name: 'Alex Morgan', role: 'CEO & Founder', initial: 'AM' },
  { name: 'Sarah Chen', role: 'CTO', initial: 'SC' },
  { name: 'James Wilson', role: 'Head of Operations', initial: 'JW' },
  { name: 'Priya Sharma', role: 'Head of Design', initial: 'PS' },
];

export default function About() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-[#0F172A] text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-4xl md:text-5xl font-bold mb-4">
            About RideAway
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-lg text-gray-300 max-w-2xl mx-auto">
            We're on a mission to make vehicle rental simple, transparent, and accessible for everyone.
          </motion.p>
        </div>
      </div>

      {/* Story */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl font-bold text-[#0F172A] mb-4">Our Story</h2>
            <p className="text-gray-600 mb-4 leading-relaxed">
              Founded in 2024, RideAway began with a simple idea: what if renting a vehicle was as easy as booking a ride? We saw a fragmented market filled with hidden fees, poor customer service, and outdated processes.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Today, RideAway connects thousands of vehicle owners with renters across 45+ cities, providing a seamless platform that prioritizes trust, safety, and convenience.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-8 h-64 flex items-center justify-center">
            <Heart className="w-20 h-20 text-[#2563EB] opacity-40" />
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-16">
        <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-[#F8FAFC] p-8 rounded-2xl">
            <Target className="w-10 h-10 text-[#2563EB] mb-4" />
            <h3 className="text-xl font-bold text-[#0F172A] mb-3">Our Mission</h3>
            <p className="text-gray-600">
              To democratize vehicle access by creating a trusted marketplace where anyone can rent or share vehicles safely and affordably.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="bg-[#F8FAFC] p-8 rounded-2xl">
            <Award className="w-10 h-10 text-[#22C55E] mb-4" />
            <h3 className="text-xl font-bold text-[#0F172A] mb-3">Our Vision</h3>
            <p className="text-gray-600">
              To become the world's most trusted vehicle sharing platform, reducing the need for private ownership and promoting sustainable mobility.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-white mb-1">{s.value}</p>
              <p className="text-gray-400 text-sm">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-[#0F172A] mb-12">Our Team</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {team.map((t, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[#2563EB] to-blue-400 rounded-full flex items-center justify-center text-white font-bold text-lg mx-auto mb-4">
                {t.initial}
              </div>
              <h4 className="font-semibold text-[#0F172A]">{t.name}</h4>
              <p className="text-sm text-gray-500">{t.role}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
