import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, MapPin, DollarSign, Clock, User, Car, CheckCircle, CreditCard, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/bookings/${id}`).then(res => { setBooking(res.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center"><div className="animate-pulse h-8 bg-gray-200 rounded w-64" /></div>;
  if (!booking) return <div className="min-h-screen bg-[#F8FAFC] p-8 text-center">Booking not found</div>;

  const isRenter = user?._id === booking.renter?._id;
  const isOwner = user?._id === booking.owner?._id;
  const canPay = isRenter && booking.status === 'approved' && booking.paymentStatus !== 'paid';

  const statusSteps = [
    { label: 'Booking Requested', status: 'pending', done: ['pending','approved','paid','active','completed'].includes(booking.status) },
    { label: 'Owner Approved', status: 'approved', done: ['approved','paid','active','completed'].includes(booking.status) },
    { label: 'Payment Completed', status: 'paid', done: ['paid','active','completed'].includes(booking.status) },
    { label: 'Trip Started', status: 'active', done: ['active','completed'].includes(booking.status) },
    { label: 'Trip Completed', status: 'completed', done: booking.status === 'completed' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-[#2563EB] mb-6 text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-xl font-bold text-[#0F172A]">Booking #{booking._id.slice(-6).toUpperCase()}</h1>
                <p className="text-sm text-gray-500 mt-1">Placed on {new Date(booking.createdAt).toLocaleDateString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                booking.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                booking.status === 'paid' ? 'bg-purple-100 text-purple-700' :
                booking.status === 'active' ? 'bg-indigo-100 text-indigo-700' :
                booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                booking.status === 'rejected' ? 'bg-red-100 text-red-700' :
                'bg-gray-100 text-gray-700'
              }`}>{booking.status}</span>
            </div>

            {/* Timeline */}
            <div className="flex items-center gap-2 overflow-x-auto py-2">
              {statusSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step.done ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                    {step.done ? <CheckCircle className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-xs font-medium whitespace-nowrap ${step.done ? 'text-green-700' : 'text-gray-400'}`}>{step.label}</span>
                  {i < statusSteps.length - 1 && <div className="w-4 h-px bg-gray-200" />}
                </div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Vehicle Info */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-[#0F172A] mb-4 flex items-center gap-2"><Car className="w-5 h-5 text-[#2563EB]" /> Vehicle</h3>
              <img src={booking.car?.images?.[0]?.url || booking.car?.images?.[0] || 'https://via.placeholder.com/400x250'} alt="" className="w-full h-40 object-cover rounded-xl mb-4" />
              <h4 className="font-bold text-lg">{booking.car?.name}</h4>
              <p className="text-sm text-gray-500">{booking.car?.brand} {booking.car?.model} • {booking.car?.year}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 text-sm text-gray-500">
                <span>{booking.car?.fuelType}</span>
                <span>{booking.car?.transmission}</span>
                <span>{booking.car?.seats} Seats</span>
                <span>{booking.car?.location}</span>
              </div>
            </div>

            {/* Booking Details */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-[#0F172A] mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-[#2563EB]" /> Booking Details</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><MapPin className="w-4 h-4" /> Pickup Location</span>
                  <span className="font-medium text-[#0F172A]">{booking.pickupLocation}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><Calendar className="w-4 h-4" /> Pickup Date</span>
                  <span className="font-medium text-[#0F172A]">{new Date(booking.pickupDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><Calendar className="w-4 h-4" /> Return Date</span>
                  <span className="font-medium text-[#0F172A]">{new Date(booking.returnDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center gap-2"><Clock className="w-4 h-4" /> Duration</span>
                  <span className="font-medium text-[#0F172A]">{booking.days} days</span>
                </div>
              </div>

              <div className="border-t mt-4 pt-4 space-y-2">
                <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Rental Amount</span><span>${booking.rentalAmount}</span></div>
                <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Platform Fee</span><span>${booking.platformFee}</span></div>
                <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Tax</span><span>${booking.tax}</span></div>
                {booking.deposit > 0 && <div className="flex items-center justify-between text-sm"><span className="text-gray-500">Security Deposit</span><span>${booking.deposit}</span></div>}
                <div className="flex items-center justify-between font-bold text-[#0F172A] pt-2 border-t">
                  <span>Total</span>
                  <span>${booking.totalAmount}</span>
                </div>
              </div>

              {canPay && (
                <button onClick={() => navigate(`/payment/${booking._id}`)} className="w-full mt-4 bg-[#2563EB] text-white py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center gap-2">
                  <CreditCard className="w-4 h-4" /> Pay Now
                </button>
              )}
            </div>
          </div>

          {/* People */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-[#0F172A] mb-3 flex items-center gap-2"><User className="w-5 h-5 text-[#2563EB]" /> Renter</h3>
              <p className="font-medium">{booking.renter?.name}</p>
              <p className="text-sm text-gray-500">{booking.renter?.email}</p>
            </div>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-[#0F172A] mb-3 flex items-center gap-2"><User className="w-5 h-5 text-[#2563EB]" /> Owner</h3>
              <p className="font-medium">{booking.owner?.name}</p>
              <p className="text-sm text-gray-500">{booking.owner?.email}</p>
            </div>
          </div>

          {/* Cancellation Info */}
          {booking.status === 'cancelled' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 rounded-2xl border border-red-100 p-6">
              <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                <XCircle className="w-5 h-5" /> Cancellation Details
              </h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-red-600 mb-1">Cancelled On</p>
                  <p className="font-semibold text-red-900">{new Date(booking.cancelledAt).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-red-600 mb-1">Reason</p>
                  <p className="font-semibold text-red-900 capitalize">{booking.cancellationReason?.replace(/_/g, ' ') || 'Not specified'}</p>
                </div>
                {booking.cancellationComment && (
                  <div className="md:col-span-3">
                    <p className="text-red-600 mb-1">Comment</p>
                    <p className="font-semibold text-red-900">{booking.cancellationComment}</p>
                  </div>
                )}
                <div>
                  <p className="text-red-600 mb-1">Refund Amount</p>
                  <p className="font-semibold text-red-900">₹{booking.refundAmount || 0}</p>
                </div>
                <div>
                  <p className="text-red-600 mb-1">Refund Status</p>
                  <p className="font-semibold text-red-900 capitalize">{booking.refundStatus || 'N/A'}</p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
