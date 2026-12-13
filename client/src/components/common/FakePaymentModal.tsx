import { useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Landmark,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { paymentApi } from '../../api/payment.api';
import type { Payment } from '../../types';
import { extractErrorMessage, formatCurrency } from '../../utils/formatters';

interface FakePaymentModalProps {
  open: boolean;
  orderId: number;
  orderNumber: string;
  amount: number;
  onClose: () => void;
  onSuccess: (payment: Payment) => void;
}

const METHODS = [
  { id: 'UPI', label: 'UPI (PhonePe / GPay)', gateway: 'Phone Pay', icon: Smartphone },
  { id: 'CARD', label: 'Credit / Debit Card', gateway: 'AuraPay Card', icon: CreditCard },
  { id: 'NET_BANKING', label: 'Net Banking', gateway: 'AuraPay NetBank', icon: Landmark },
  { id: 'COD', label: 'Cash on Delivery', gateway: 'COD Settlement', icon: Wallet },
] as const;

export default function FakePaymentModal({
  open,
  orderId,
  orderNumber,
  amount,
  onClose,
  onSuccess,
}: FakePaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<(typeof METHODS)[number]>(
    METHODS[0]
  );
  const [upiId, setUpiId] = useState('mayur@ybl');
  const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('424');
  const [bankName, setBankName] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);
  const [verifiedPayment, setVerifiedPayment] = useState<Payment | null>(null);

  if (!open) return null;

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      // Step 1: Call backend POST /payment/initiate
      const initRes = await paymentApi.initiate({
        orderId,
        paymentGateway: selectedMethod.gateway,
        method: selectedMethod.id,
      });
      const paymentRecord = initRes.data.data;

      // Smooth simulated gateway authorization delay
      await new Promise((resolve) => setTimeout(resolve, 1100));

      // Step 2: Call backend POST /payment/verify
      const verifyRes = await paymentApi.verify(paymentRecord.id);
      const confirmed = verifyRes.data.data;

      setVerifiedPayment(confirmed);
      toast.success('Simulated payment verified successfully!');
      setTimeout(() => {
        onSuccess(confirmed);
      }, 900);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Payment simulation failed'));
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={processing ? undefined : onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-md"
      />

      <div className="liquid-glass-strong relative z-10 w-full max-w-lg rounded-3xl p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md border  border-cyan-400/30 bg-cyan-500/15 px-2 py-3 text-md font-medium text-cyan-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Payment Gateway
            </span>
            <h3 className="mt-1.5 font-display text-xl font-bold text-white">
              Complete Payment
            </h3>
            <p className="text-xs text-slate-400">
              Order {orderNumber} • Payable:{' '}
              <span className="font-semibold text-cyan-300">
                {formatCurrency(amount)}
              </span>
            </p>
          </div>

          {!processing && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-300 hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {verifiedPayment ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h4 className="mt-3 font-display text-xl font-bold text-white">
              Payment Confirmed
            </h4>
            <p className="mt-1 text-sm text-slate-300">
              Transaction ID:{' '}
              <span className="font-mono text-cyan-300">
                {verifiedPayment.transactionId}
              </span>
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Redirecting to your orders & PDF invoice...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSimulatePayment} className="space-y-5">
            <div className="grid grid-cols-2 gap-2.5">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = selectedMethod.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMethod(m)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium transition ${
                      active
                        ? 'border-cyan-400/60 bg-cyan-500/20 text-white'
                        : 'border-white/12 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-cyan-300" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {selectedMethod.id === 'UPI' && (
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Demo UPI ID
                </label>
                <input
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="glass-input font-mono"
                />
              </div>
            )}

            {selectedMethod.id === 'CARD' && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    Test Card Number
                  </label>
                  <input
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="glass-input font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">Expiry</label>
                    <input
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="glass-input font-mono"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-300">CVV</label>
                    <input
                      required
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="glass-input font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {selectedMethod.id === 'NET_BANKING' && (
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  Select Demo Bank
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="glass-input bg-slate-900"
                >
                  <option value="HDFC Bank">HDFC Bank</option>
                  <option value="ICICI Bank">ICICI Bank</option>
                  <option value="State Bank of India">State Bank of India</option>
                  <option value="Axis Bank">Axis Bank</option>
                </select>
              </div>
            )}

            {selectedMethod.id === 'COD' && (
              <div className="rounded-xl border border-amber-400/25 bg-amber-500/10 p-3 text-xs text-amber-200">
                No online charge now. This test flow records a simulated COD
                payment confirmation against your order.
              </div>
            )}

            <button
              type="submit"
              disabled={processing}
              className="glass-btn-secondary w-full py-3 duration-[300ms] hover:bg-[green]"
            >
              {processing
                ? 'Processing Simulated Payment...'
                : `Pay ${formatCurrency(amount)} (Test Mode)`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
