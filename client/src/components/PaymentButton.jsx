import { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { CreditCard } from 'lucide-react';

const PaymentButton = ({ bookingId, amount, onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      // Validate inputs
      if (!bookingId) {
        throw new Error('Booking ID is required');
      }
      if (!amount || amount <= 0) {
        throw new Error('Invalid amount');
      }

      // Check if Razorpay is loaded
      if (!window.Razorpay) {
        throw new Error('Razorpay SDK not loaded. Please refresh the page.');
      }

      const { data } = await api.post('/payment/create-order', { bookingId });

      // Validate response data
      if (!data.orderId || !data.key || !data.amount) {
        throw new Error('Invalid payment order response');
      }

      const options = {
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: 'CarRental',
        description: 'Car Booking Payment',
        order_id: data.orderId,
        handler: async (response) => {
          try {
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              bookingId
            });
            toast.success('Payment successful!');
            onSuccess && onSuccess();
          } catch (err) {
            toast.error('Payment verification failed');
          }
        },
        modal: {
          ondismiss: function() {
            setLoading(false);
          }
        },
        theme: { color: '#2563eb' }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Payment initiation failed';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
    >
      <CreditCard className="w-4 h-4" />
      {loading ? 'Processing...' : `Pay $${amount}`}
    </button>
  );
};

export default PaymentButton;
