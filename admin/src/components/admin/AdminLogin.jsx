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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050505] px-6 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#dc142c]/15 blur-[140px]"
      />

      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#0b0b0d]/95 p-8 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dc142c]/15 text-[#dc142c]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white">Admin Console</h1>
              <p className="text-xs text-neutral-400">Portfolio CMS &amp; Controls</p>
            </div>
          </div>
          <CodeMark className="h-5 w-8 text-white/80" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
              className="w-full rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neutral-400">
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
              className="w-full rounded-lg border border-white/10 bg-[#050505] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition focus:border-[#dc142c]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#dc142c]/40 bg-[#dc142c]/10 px-3.5 py-2.5 text-xs text-[#ff6b7f]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#dc142c] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(220,20,44,0.35)] transition hover:bg-[#b91024] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-neutral-500">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-neutral-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Portfolio</span>
          </button>
          <span>Role: Admin</span>
        </div>
      </div>
    </div>
  );
}
