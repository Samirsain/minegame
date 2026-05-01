'use client';

import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useUser } from '@/lib/user-context';

interface PayButtonProps {
  amount: number;
  customerName: string;
  email: string;
  disabled?: boolean;
}

export const PayButton = ({ amount, customerName, email, disabled }: PayButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useUser();

  const handlePayment = async () => {
    if (amount < 100 || amount > 50000) {
      toast.error('Invalid Amount', {
        description: 'Amount must be between ₹100 and ₹50,000'
      });
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch('/api/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount,
          customerName,
          email,
          userId: user.id,
          mobile: user.mobile
        }),
      });

      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        console.error('[PayButton] Non-JSON response:', text);
        throw new Error('Server error. Please try again.');
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.paymentUrl) {
        toast.loading('Redirecting to secure gateway...');
        const pendingOrder = {
          orderId: data.orderId,
          amount: amount,
          timestamp: Date.now(),
          status: 'pending',
        };
        localStorage.setItem('lgpay-pending-order', JSON.stringify(pendingOrder));

        window.location.href = data.paymentUrl;
      } else {
        throw new Error('No payment URL received');
      }
    } catch (err: any) {
      console.error('[PayButton] Error:', err);
      toast.error('Payment Failed', {
        description: err.message || 'Something went wrong. Please try again.'
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <Button
        onClick={handlePayment}
        disabled={isLoading || disabled || amount < 100}
        className="w-full bg-gradient-to-r from-success-green to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold font-[Epilogue] py-7 rounded-2xl shadow-[0_8px_24px_rgba(16,185,129,0.3)] transition-all duration-300 group relative overflow-hidden text-lg tracking-wider"
      >
        {isLoading ? (
          <div className="flex items-center space-x-3">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>CONNECTING...</span>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-3">
            <ShieldCheck className="h-6 w-6 group-hover:scale-110 transition-transform duration-200" />
            <span>PAY ₹{amount.toLocaleString('en-IN')}</span>
          </div>
        )}

        {/* Shine effect on hover */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-[200%] group-hover:translate-x-[200%] transition-transform duration-700" />
      </Button>

      {/* Min amount hint */}
      {(amount < 100 || amount > 50000) && amount > 0 && (
        <p className="text-xs text-accent-gold/80 font-bold text-center">
          Deposit amount must be between ₹100 and ₹50,000
        </p>
      )}
    </div>
  );
};
