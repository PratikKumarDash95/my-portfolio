import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, Loader2, CheckCircle2, AlertCircle, Lock, BadgeCheck } from 'lucide-react';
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

function PaymentTrustStrip() {
  return (
    <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <span className="inline-flex h-6 items-center rounded border border-white/10 bg-white/[0.06] px-2 text-[10px] font-bold tracking-wider text-neutral-200">
          UPI
        </span>
        <span className="inline-flex h-6 items-center rounded border border-white/10 bg-white/[0.06] px-2 text-[10px] font-extrabold italic tracking-tight text-sky-300">
          VISA
        </span>
        <span className="inline-flex h-6 items-center gap-1 rounded border border-white/10 bg-white/[0.06] px-2 text-[10px] font-bold text-neutral-200">
          <span className="relative flex h-2.5 w-4 items-center">
            <span className="h-2.5 w-2.5 rounded-full bg-[#eb001b]" />
            <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-[#f79e1b]/90" />
          </span>
          Mastercard
        </span>
        <span className="inline-flex h-6 items-center rounded border border-white/10 bg-white/[0.06] px-2 text-[10px] font-bold italic text-emerald-300">
          RuPay
        </span>
        <span className="inline-flex h-6 items-center rounded border border-[#3395ff]/30 bg-[#072654]/70 px-2 text-[10px] font-bold tracking-tight text-[#6db5ff]">
          Razorpay
        </span>
      </div>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
        <Lock className="h-3 w-3 text-emerald-400" />
        <span>256-bit SSL encrypted · Direct checkout via Razorpay</span>
      </p>
    </div>
  );
}

export default function CoffeeModal({ open, onClose, config, ownerName = 'Pratik Kumar Dash' }) {
  const unitPrice = Number(config?.unitPrice) >= 10 ? Number(config.unitPrice) : 101;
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
          coffees,
          isCustom: Boolean(customAmount),
          customAmount: customAmount ? Math.round(Number(customAmount) || 0) : undefined,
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
        description: `Support ${ownerName} (${coffees} Coffee${coffees > 1 ? 's' : ''})`,
        image: 'https://res.cloudinary.com/u6cowbaz/image/upload/v1797758974/pratik-portfolio/logo.png',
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
              text: verify.message || 'Thank you so much for supporting my work!',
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
          className="fixed inset-0 z-[80] bg-black/45 backdrop-blur-[2px]"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            aria-label="Buy Me a Coffee"
            className="fixed inset-y-0 right-0 flex w-full max-w-[410px] flex-col overflow-y-auto border-l border-white/12 bg-[#0b0b0e]/96 shadow-[-24px_0_80px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            {/* Creator Trust Header */}
            <div className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-br from-[#2a070d] via-[#14080b] to-[#0c0c0f] px-5 pb-4 pt-5 sm:px-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#dc142c]/25 blur-3xl"
              />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close support modal"
                className="absolute right-4 top-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/40 text-neutral-300 backdrop-blur-sm transition hover:border-[#dc142c] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

                      <div className="relative flex items-center gap-3.5 pr-8">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#dc142c]/70 bg-gradient-to-b from-[#2b090f] to-[#09090b] shadow-lg">
                          <img
                            src="https://res.cloudinary.com/u6cowbaz/image/upload/v1797758977/pratik-portfolio/portrait.png"
                            alt={ownerName}
                            className="h-full w-full scale-110 object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="truncate text-base font-bold text-white">{ownerName}</h3>
                            <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />
                          </div>
                          <p className="mt-0.5 text-xs text-neutral-300">
                            {config?.title || 'Buy me a coffee'} · Support open builds
                          </p>
                              <div className="mt-1.5 flex items-center gap-2">
                                <img src="https://res.cloudinary.com/u6cowbaz/image/upload/v1797758974/pratik-portfolio/logo.png" alt="PD" className="h-3.5 w-auto opacity-90" />
                                <span className="h-1 w-1 rounded-full bg-neutral-600" />
                                <span className="text-[11px] font-medium text-neutral-400">pratikdash.dev</span>
                              </div>
                            </div>
                          </div>
                      </div>

                        {/* Modal Body */}
                        <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                          {state.type === 'success' ? (
                            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-center">
                              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                              <h4 className="mt-3 text-lg font-bold text-white">Thank you for the coffee!</h4>
                              <p className="mt-1 text-sm text-emerald-200">{state.text}</p>
                              {state.paymentId && (
                                <p className="mt-3 rounded-lg border border-white/10 bg-black/50 px-3 py-1.5 font-mono text-[11px] text-neutral-300">
                                  Receipt: {state.paymentId}
                                </p>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setState({ type: 'idle', text: '', paymentId: '' });
                                  onClose();
                                }}
                                className="mt-5 rounded-lg bg-[#dc142c] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#b91024]"
                              >
                                Back to Portfolio
                              </button>
                            </div>
                          ) : (
                            <form onSubmit={handlePay} className="space-y-4">
                              {/* Amount Tiers */}
                              <div>
                                <div className="mb-2 flex items-center justify-between">
                                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                                    Select Amount
                                  </span>
                                  <span className="text-[11px] text-neutral-500">₹{unitPrice} / coffee</span>
                                </div>

                                <div
                      className="grid gap-2.5"
                      style={{
                        gridTemplateColumns: `repeat(${Math.min(Math.max(presets.length, 1), 4)}, minmax(0, 1fr))`,
                      }}
                    >
                                  {presets.map((qty, idx) => {
                                    const active = !customAmount && coffees === qty;
                                    const isPopular = idx === 1;
                                    return (
                                      <button
                                        key={qty}
                                        type="button"
                                        onClick={() => {
                                          setCoffees(qty);
                                          setCustomAmount('');
                                        }}
                                        className={`relative rounded-xl border px-3 py-3 text-center transition ${active
                                            ? 'border-[#dc142c] bg-[#dc142c]/15 text-white ring-1 ring-[#dc142c]/40'
                                            : 'border-white/10 bg-[#070709] text-neutral-300 hover:border-white/25 hover:bg-white/[0.03]'
                                          }`}
                                      >
                                        {isPopular && (
                                          <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-[#dc142c] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                                            Popular
                                          </span>
                                        )}
                                        <div className="flex items-center justify-center gap-1 text-xs font-medium text-neutral-300">
                                          <Coffee className={`h-3.5 w-3.5 ${active ? 'text-[#ff4d63]' : 'text-neutral-500'}`} />
                                          <span>× {qty}</span>
                                        </div>
                                        <div className="mt-1 text-base font-bold tabular-nums text-white">
                                          ₹{qty * unitPrice}
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Custom Amount */}
                              <div className="relative">
                                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-400">
                                  ₹
                                </span>
                                <input
                                  type="number"
                                  min={10}
                                  max={50000}
                                  placeholder="Custom amount (e.g. 250)"
                                  value={customAmount}
                                  onChange={(e) => setCustomAmount(e.target.value)}
                                  className="w-full rounded-xl border border-white/10 bg-[#070709] py-2.5 pl-8 pr-3.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                                />
                              </div>

                                  {/* Supporter Details */}
                                  <div className="grid gap-2.5 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      placeholder="Your name (optional)"
                                      value={name}
                                      onChange={(e) => setName(e.target.value)}
                                      className="w-full rounded-xl border border-white/10 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                                    />
                                    <input
                                      type="email"
                                      placeholder="Email for receipt"
                                      value={email}
                                      onChange={(e) => setEmail(e.target.value)}
                                      className="w-full rounded-xl border border-white/10 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                                    />
                                  </div>

                  <textarea
                    rows={2}
                    placeholder="Leave a short note (optional)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                  />

                  {state.type === 'error' && (
                                      <div className="flex items-start gap-2 rounded-xl border border-[#dc142c]/40 bg-[#dc142c]/10 px-3.5 py-2.5 text-xs text-[#ff6b7f]">
                                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                                        <span>{state.text}</span>
                                      </div>
                                    )}

                              <button
                                type="submit"
                                disabled={state.type === 'loading' || totalAmount < 10}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#dc142c] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(220,20,44,0.32)] transition hover:bg-[#b91024] disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {state.type === 'loading' ? (
                                  <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span>Opening Razorpay…</span>
                                  </>
                                ) : (
                                  <>
                                    <Coffee className="h-4 w-4" />
                                    <span>Support ₹{totalAmount} Securely</span>
                                  </>
                                )}
                              </button>

                              <PaymentTrustStrip />
                            </form>
                          )}
                        </div>
                      </motion.aside>
                    </motion.div>
                  )}
                </AnimatePresence>
              );
}
