import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { ShieldCheck, CreditCard, Smartphone, Wallet, ArrowLeft, CheckCircle } from 'lucide-react';

const methods = [
  { key: 'upi', label: 'UPI', icon: Smartphone, desc: 'Pay using any UPI app' },
  { key: 'card', label: 'Credit/Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, RuPay' },
  { key: 'wallet', label: 'Wallet', icon: Wallet, desc: 'Paytm, PhonePe, etc.' },
];

export default function PaymentSimulation() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState('upi');
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    api.get(`/bookings/${bookingId}`).then(res => setBooking(res.data)).catch(() => {});
  }, [bookingId]);

  const handlePay = async () => {
    setProcessing(true);
    try {
      await api.post('/payment/simulate', { bookingId, method: selectedMethod });
      setSuccess(true);
      toast.success('Payment successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payment failed');
    } finally {
      setProcessing(false);
    }
  };

  if (!booking) return <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">Loading...</div>;

  if (success) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 max-w-md w-full text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Payment Successful!</h2>
          <p className="text-gray-500 mb-6">Your booking has been confirmed. Transaction ID saved.</p>
          <button onClick={() => navigate('/my-bookings')} className="w-full bg-[#2563EB] text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition">View My Bookings</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#2563EB] mb-6 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xl font-bold text-[#0F172A] mb-1">Complete Payment</h2>
            <p className="text-gray-500 text-sm">Select a payment method to confirm your booking</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-[#0F172A] mb-4">Booking Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Vehicle</span><span className="font-medium">{booking.car?.name}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Dates</span><span className="font-medium">{new Date(booking.pickupDate).toLocaleDateString()} - {new Date(booking.returnDate).toLocaleDateString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Rental</span><span>₹{booking.rentalAmount}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Platform Fee</span><span>₹{booking.platformFee}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Tax</span><span>₹{booking.tax}</span></div>
              {booking.deposit > 0 && <div className="flex justify-between"><span className="text-gray-500">Deposit</span><span>₹{booking.deposit}</span></div>}
              <div className="flex justify-between font-bold text-[#0F172A] text-base pt-2 border-t"><span>Total</span><span>₹{booking.totalAmount}</span></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="font-bold text-[#0F172A] mb-4">Payment Method</h3>
            <div className="space-y-3">
              {methods.map((m) => {
                const Icon = m.icon;
                return (
                  <button key={m.key} onClick={() => setSelectedMethod(m.key)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition text-left ${selectedMethod === m.key ? 'border-[#2563EB] bg-blue-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${selectedMethod === m.key ? 'bg-[#2563EB] text-white' : 'bg-gray-100 text-gray-500'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A]">{m.label}</p>
                      <p className="text-xs text-gray-500">{m.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500 bg-white rounded-xl p-4 border border-gray-100">
            <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
            <span>Your payment is secure and encrypted. This is a simulated payment for testing.</span>
          </div>

          <button onClick={handlePay} disabled={processing} className="w-full bg-[#2563EB] text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:opacity-50">
            {processing ? 'Processing...' : <>Pay ₹{booking.totalAmount}</>}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
