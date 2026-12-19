import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MapPin, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { submitContact } from '../api/client.js';

const initialForm = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function ContactSection({ data }) {
  const email = data?.email || 'pratikdash9938@gmail.com';
  const location = data?.location || 'Centurion University, Bhubaneswar, Odisha';

  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState({ type: 'idle', text: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'loading', text: '' });
    try {
      const res = await submitContact(form);
      setStatus({
        type: 'success',
        text: res.message || 'Message sent successfully!',
      });
      setForm(initialForm);
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.message || 'Could not reach the server. Please email directly.',
      });
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden border-t border-white/10 bg-[#050505] py-14 sm:py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/2 h-[480px] w-[480px] -translate-y-1/2 rounded-full bg-[#dc142c]/12 blur-[140px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-12 lg:px-16">
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#dc142c]">
              {data?.eyebrow || 'Contact'}
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[-0.02em] text-white sm:mt-3 sm:text-4xl md:text-5xl">
              {data?.title || "Let's Build Together"}
            </h2>
            {data?.description && (
              <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400 sm:mt-5 sm:text-base">
                {data.description}
              </p>
            )}

            <div className="mt-9 space-y-4">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0b0b0d] p-4 transition hover:border-[#dc142c]/50"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#dc142c]/15 text-[#dc142c]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Email
                  </p>
                  <p className="text-sm font-medium text-white">{email}</p>
                </div>
              </a>

              <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#0b0b0d] p-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#dc142c]/15 text-[#dc142c]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Location
                  </p>
                  <p className="text-sm font-medium text-white">{location}</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-2xl border border-white/10 bg-[#0b0b0d] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
                />
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="contact-subject" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="Freelance project, full-time role, collaboration..."
                className="w-full rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
              />
            </div>

            <div className="mt-5">
              <label htmlFor="contact-message" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                required
                minLength={10}
                value={form.message}
                onChange={handleChange}
                placeholder="Tell me about what you're building..."
                className="w-full resize-none rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
              />
            </div>

            {status.type === 'success' && (
              <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{status.text}</span>
              </div>
            )}

            {status.type === 'error' && (
              <div className="mt-5 flex items-center gap-2.5 rounded-lg border border-[#dc142c]/40 bg-[#dc142c]/10 px-4 py-3 text-sm text-[#ff6b7f]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status.type === 'loading'}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#dc142c] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(220,20,44,0.35)] transition hover:bg-[#b91024] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {status.type === 'loading' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <span>Send Message</span>
                  <Send className="h-4 w-4" />
                </>
              )}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
