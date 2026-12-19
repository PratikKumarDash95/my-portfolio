import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, Loader2, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { createCoffeeOrder, verifyCoffeePayment } from '../api/client.js';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CoffeeModal({ open, onClose, config, ownerName = 'Pratik Kumar Dash' }) {
  const unitPrice = Number(config?.unitPrice) >= 10 ? Number(config.unitPrice) : 99;
  const presets = Array.isArray(config?.presets) && config.presets.length ? config.presets : [1, 3, 5];

  const [coffees, setCoffees] = useState(presets[0] || 1);
  const [customAmount, setCustomAmount] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [state, setState] = useState({ type: 'idle', text: '', paymentId: '' });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const totalAmount = customAmount ? Math.round(Number(customAmount) || 0) : coffees * unitPrice;

  const handlePay = async (e) => {
    e.preventDefault();
    if (totalAmount < 10 || totalAmount > 50000) {
      setState({ type: 'error', text: 'Please enter an amount between ₹10 and ₹50,000.', paymentId: '' });
      return;
    }

    setState({ type: 'loading', text: '', paymentId: '' });

    try {
      const [order, loaded] = await Promise.all([
        createCoffeeOrder({
          amount: totalAmount,
          coffees: customAmount ? Math.max(1, Math.round(totalAmount / unitPrice)) : coffees,
          name,
          email,
          note,
        }),
        loadRazorpayScript(),
      ]);

      if (!loaded || !window.Razorpay) {
        throw new Error('Could not load Razorpay Checkout. Check your internet connection.');
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: ownerName,
        description: `Buy ${coffees} Coffee${coffees > 1 ? 's' : ''}`,
        order_id: order.orderId,
        prefill: {
          name: name || undefined,
          email: email || undefined,
        },
        notes: { note: note || '' },
        theme: { color: '#dc142c' },
        handler: async (response) => {
          try {
            const verify = await verifyCoffeePayment(response);
            setState({
              type: 'success',
              text: verify.message || 'Thank you so much for the coffee!',
              paymentId: verify.paymentId || response.razorpay_payment_id,
            });
            setName('');
            setEmail('');
            setNote('');
            setCustomAmount('');
          } catch (err) {
            setState({
              type: 'error',
              text: err.message || 'Payment verification failed.',
              paymentId: '',
            });
          }
        },
        modal: {
          ondismiss: () => {
            setState((prev) => (prev.type === 'loading' ? { type: 'idle', text: '', paymentId: '' } : prev));
          },
        },
      });

      rzp.on('payment.failed', (resp) => {
        setState({
          type: 'error',
          text: resp?.error?.description || 'Payment failed. Please try again.',
          paymentId: '',
        });
      });

      rzp.open();
    } catch (err) {
      setState({
        type: 'error',
        text: err.message || 'Unable to start Razorpay checkout.',
        paymentId: '',
      });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b0e] p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close coffee modal"
              className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-neutral-400 transition hover:border-[#dc142c] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dc142c]/15 text-[#dc142c]">
                <Coffee className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold uppercase tracking-tight text-white">
                  {config?.title || 'Fuel the Next Build'}
                </h3>
                <p className="text-xs text-neutral-400">
                  {config?.subtitle || 'Support my work with a quick coffee via Razorpay.'}
                </p>
              </div>
            </div>

            {state.type === 'success' ? (
              <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h4 className="mt-3 text-lg font-bold text-white">Cheers!</h4>
                <p className="mt-1 text-sm text-emerald-200">{state.text}</p>
                {state.paymentId && (
                  <p className="mt-3 rounded-md bg-black/40 px-3 py-1.5 font-mono text-[11px] text-neutral-300">
                    Payment ID: {state.paymentId}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setState({ type: 'idle', text: '', paymentId: '' });
                    onClose();
                  }}
                  className="mt-5 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b91024]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePay} className="mt-6 space-y-4">
                <div>
                  <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Choose quantity (₹{unitPrice} each)
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {presets.map((qty) => {
                      const active = !customAmount && coffees === qty;
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => {
                            setCoffees(qty);
                            setCustomAmount('');
                          }}
                          className={`rounded-xl border px-3 py-2.5 text-center transition ${
                            active
                              ? 'border-[#dc142c] bg-[#dc142c]/20 text-white shadow-[0_0_20px_rgba(220,20,44,0.25)]'
                              : 'border-white/10 bg-[#050505] text-neutral-300 hover:border-white/25'
                          }`}
                        >
                          <div className="text-sm font-bold">{qty} ☕</div>
                          <div className="text-[11px] text-neutral-400">₹{qty * unitPrice}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Or custom amount (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={50000}
                    placeholder="e.g. 250"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                  />
                  <input
                    type="email"
                    placeholder="Email (optional)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Say something nice (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full resize-none rounded-lg border border-white/10 bg-[#050505] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                />

                {state.type === 'error' && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#dc142c]/40 bg-[#dc142c]/10 px-3.5 py-2.5 text-xs text-[#ff6b7f]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{state.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={state.type === 'loading' || totalAmount < 10}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#dc142c] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(220,20,44,0.38)] transition hover:bg-[#b91024] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {state.type === 'loading' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Opening Razorpay…</span>
                    </>
                  ) : (
                    <>
                      <Coffee className="h-4 w-4" />
                      <span>Pay ₹{totalAmount} with Razorpay</span>
                    </>
                  )}
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>Secured &amp; verified via Razorpay</span>
                </p>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
