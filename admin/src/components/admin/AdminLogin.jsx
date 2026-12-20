import { useState } from 'react';
import { Lock, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';
import { loginAdmin } from '../../api/client.js';
import { CodeMark } from '../Navbar.jsx';

export default function AdminLogin({ onSuccess, onBackHome }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = await loginAdmin(email, password);
      onSuccess(payload.user);
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-5 py-12">
      {/* Blended studio backgrounds */}
      <img
        src="/admin-bg-1.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-85"
      />
      <img
        src="/admin-bg-2.jpg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-35 mix-blend-screen"
      />
      <div className="admin-grid-overlay pointer-events-none fixed inset-0" />

      <div className="studio-panel relative w-full max-w-[420px] rounded-2xl p-7 shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-8">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-3">
            <CodeMark className="h-7 w-auto" />
            <div className="h-5 w-px bg-white/10" />
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white">Studio Console</h1>
              <p className="text-[11px] text-neutral-400">pratikdash.dev</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/40 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-neutral-300">
            <Lock className="h-3 w-3 text-[#dc142c]" />
            Admin
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="pratikdash9938@gmail.com"
              className="w-full rounded-lg border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-400"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-lg border border-white/10 bg-black/60 px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-[#dc142c]/40 bg-[#dc142c]/10 px-3.5 py-2.5 text-xs text-[#ff6b7f]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#dc142c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b91024] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign In to Console</span>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-neutral-500">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-neutral-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </button>
          <span className="font-mono text-[10px]">JWT · Scrypt</span>
        </div>
      </div>
    </div>
  );
}
