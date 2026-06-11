import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import {
  Send, X, Minimize2, Maximize2, Trash2, Bot, User, Mic,
  Sparkles, Star, Fuel, Users, Calendar, ChevronRight, Loader2,
  Car, MapPin, Flame, DollarSign, Trophy, Mountain, Laugh
} from 'lucide-react';

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-3 py-2">
      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  );
}

function VehicleCardInChat({ car }) {
  return (
    <Link to={`/cars/${car._id}`} className="block bg-white rounded-lg border border-gray-100 p-3 hover:shadow-md transition min-w-[220px]">
      <div className="relative h-24 rounded-md overflow-hidden mb-2">
        <img src={car.images?.[0]?.url || car.images?.[0] || 'https://via.placeholder.com/300x150'} alt={car.name} className="w-full h-full object-cover" />
        <span className="absolute top-1.5 right-1.5 bg-white/90 backdrop-blur-sm text-[10px] font-bold px-1.5 py-0.5 rounded">
          ${car.pricePerDay}/day
        </span>
      </div>
      <p className="font-bold text-xs text-[#0F172A] truncate">{car.name}</p>
      <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-500">
        <span className="flex items-center gap-0.5"><Star className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" /> {car.avgRating || '0.0'}</span>
        <span className="flex items-center gap-0.5"><Users className="w-2.5 h-2.5" /> {car.seats}</span>
        <span className="flex items-center gap-0.5"><Fuel className="w-2.5 h-2.5" /> {car.fuelType}</span>
      </div>
      <button className="mt-2 w-full bg-[#2563EB] text-white text-[10px] font-bold py-1.5 rounded-md hover:bg-blue-700 transition flex items-center justify-center gap-1">
        Book Now <ChevronRight className="w-3 h-3" />
      </button>
    </Link>
  );
}

export default function AIChatWindow({ isOpen, onClose, context = {} }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const sessionId = useRef(`session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  const defaultSuggestions = [
    'Suggest SUV under $2500',
    'Best car for family trip',
    'Vehicles available tomorrow',
    'Luxury cars near me',
    'Best rated vehicles'
  ];

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: "Hey! I'm RideAway AI, your personal vehicle rental assistant. I can help you find vehicles, compare options, explain pricing, and recommend the best vehicle for your trip. What are you looking for?",
        suggestions: defaultSuggestions
      }]);
    }
  }, [isOpen]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const sendMessage = async (text) => {
    if (!text.trim()) return;
    if (!user) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Please login first to use the AI assistant.' }]);
      return;
    }

    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await api.post('/ai-assistant/chat', {
        message: text,
        sessionId: sessionId.current,
        context
      });
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.content,
        vehicles: res.data.vehicles || [],
        suggestions: res.data.suggestions || []
      }]);
    } catch (err) {
      console.error('AI Assistant error:', err?.response?.data || err?.message || err);
      const serverMsg = err?.response?.data?.message;
      const status = err?.response?.status;
      let displayMsg = 'I ran into an issue. Let me try a simpler approach — what type of vehicle are you looking for?';
      if (status === 401) displayMsg = 'Your session expired. Please login again to continue.';
      else if (status === 404) displayMsg = 'The AI assistant service is not available. Please make sure the server is running.';
      else if (serverMsg) displayMsg = `Error: ${serverMsg}`;
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: displayMsg
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestion = (s) => {
    sendMessage(s);
  };

  const clearChat = async () => {
    setMessages([]);
    try {
      await api.delete('/ai-assistant/history', { data: { sessionId: sessionId.current } });
    } catch { /* ignore */ }
    sessionId.current = `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setMessages([{
      role: 'assistant',
      content: "Hey! I'm RideAway AI, your personal vehicle rental assistant. What are you looking for?",
      suggestions: defaultSuggestions
    }]);
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setTimeout(() => sendMessage(transcript), 300);
    };
    recognition.start();
  };

  const formatContent = (text) => {
    // Simple markdown-like formatting
    return text
      .split('\n')
      .map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-bold text-sm text-[#0F172A] mb-1">{line.replace(/\*\*/g, '')}</p>;
        }
        if (line.startsWith('•')) {
          return <li key={i} className="text-xs text-gray-700 ml-3">{line.replace('•', '').trim()}</li>;
        }
        if (line.trim() === '') return null;
        return <p key={i} className="text-xs text-gray-700 mb-1 leading-relaxed">{line}</p>;
      })
      .filter(Boolean);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`fixed bottom-24 right-6 z-50 flex flex-col ${
        isExpanded ? 'w-[600px] h-[80vh]' : 'w-[380px] h-[520px]'
      } rounded-2xl overflow-hidden shadow-2xl border border-white/20`}
      style={{
        background: 'rgba(255, 255, 255, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)'
      }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">RideAway AI</p>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-indigo-200">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80">
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button onClick={clearChat} className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80" title="Clear chat">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/20 transition text-white/80">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4 scrollbar-thin">
        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''} flex items-end gap-2`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  msg.role === 'user' ? 'bg-[#2563EB]' : 'bg-gradient-to-br from-indigo-500 to-violet-500'
                }`}>
                  {msg.role === 'user' ? <User className="w-3 h-3 text-white" /> : <Bot className="w-3 h-3 text-white" />}
                </div>
                <div className={`rounded-xl px-3.5 py-2.5 ${
                  msg.role === 'user'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white/90 border border-gray-100 text-gray-800'
                }`}>
                  <div className="text-xs leading-relaxed">
                    {formatContent(msg.content)}
                  </div>
                  {/* Vehicle Cards */}
                  {msg.vehicles?.length > 0 && (
                    <div className={`flex gap-2 mt-3 ${msg.vehicles.length > 2 ? 'overflow-x-auto pb-1' : ''}`}>
                      {msg.vehicles.map(car => (
                        <VehicleCardInChat key={car._id} car={car} />
                      ))}
                    </div>
                  )}
                  {/* Suggestion Chips */}
                  {msg.suggestions?.length > 0 && msg.role === 'assistant' && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.suggestions.map((s, si) => (
                        <button
                          key={si}
                          onClick={() => handleSuggestion(s)}
                          className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full border border-indigo-100 hover:bg-indigo-100 transition font-medium"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-start gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center shrink-0">
              <Bot className="w-3 h-3 text-white" />
            </div>
            <div className="bg-white/90 border border-gray-100 rounded-xl px-3 py-2">
              <TypingIndicator />
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Actions Command Center */}
      <div className="px-4 pt-3 pb-1 shrink-0 bg-white/40">
        <p className="text-[10px] text-gray-400 mb-1.5 font-medium uppercase tracking-wide flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Quick Actions
        </p>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { label: 'Find Vehicles', icon: Car, query: 'Show me available vehicles', color: 'bg-blue-50 text-blue-700 border-blue-100' },
            { label: 'Near Me', icon: MapPin, query: 'Vehicles near my location', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
            { label: 'Trending Cars', icon: Flame, query: 'Show trending vehicles', color: 'bg-orange-50 text-orange-700 border-orange-100' },
            { label: 'Best Deals', icon: DollarSign, query: 'Best deals under $3000', color: 'bg-violet-50 text-violet-700 border-violet-100' },
            { label: 'Top Rated', icon: Trophy, query: 'Best rated vehicles', color: 'bg-amber-50 text-amber-700 border-amber-100' },
            { label: 'Family Cars', icon: Users, query: 'Best car for family trip', color: 'bg-rose-50 text-rose-700 border-rose-100' },
            { label: 'Road Trip', icon: Mountain, query: 'Best road trip vehicles', color: 'bg-cyan-50 text-cyan-700 border-cyan-100' },
            { label: 'Crack a Joke', icon: Laugh, query: 'Crack me a joke', color: 'bg-pink-50 text-pink-700 border-pink-100' },
          ].map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => sendMessage(action.query)}
              disabled={isTyping}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-medium whitespace-nowrap transition hover:shadow-sm disabled:opacity-40 ${action.color}`}
            >
              <action.icon className="w-3.5 h-3.5" />
              {action.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-gray-100 bg-white/60 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startVoice}
            className={`p-2 rounded-lg transition ${isListening ? 'bg-red-50 text-red-500 animate-pulse' : 'hover:bg-gray-100 text-gray-400'}`}
            title="Voice input"
          >
            <Mic className="w-4 h-4" />
          </button>
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="w-full bg-gray-50 rounded-xl pl-3 pr-10 py-2.5 text-sm text-[#0F172A] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 border border-transparent focus:border-[#2563EB]/30"
            />
            {input && (
              <button
                type="button"
                onClick={() => setInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 rounded-xl text-white hover:shadow-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 mt-1.5 text-center flex items-center justify-center gap-1">
          <Sparkles className="w-3 h-3" /> Powered by RideAway Intelligence
        </p>
      </form>
    </motion.div>
  );
}
