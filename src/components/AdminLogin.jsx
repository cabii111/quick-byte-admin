import { useState } from 'react';
import { Lock, Mail, Zap, AlertCircle, LogIn } from 'lucide-react';

const EXPECTED_EMAIL =
  import.meta.env.VITE_ADMIN_EMAIL || 'admin@quickbyte.com';
const EXPECTED_PASSWORD =
  import.meta.env.VITE_ADMIN_PASSWORD || 'QuickByte@2026';

export const ADMIN_SESSION_KEY = 'qb_admin_session';

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (
      email.trim().toLowerCase() === EXPECTED_EMAIL.toLowerCase() &&
      password === EXPECTED_PASSWORD
    ) {
      const session = {
        email: email.trim().toLowerCase(),
        loggedInAt: new Date().toISOString(),
      };
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
      onLoginSuccess(session);
      return;
    }

    setError('Invalid staff credentials. Please check your email and password.');
  };

  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient orange glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 30%, rgba(255, 122, 0, 0.12), transparent 60%)',
        }}
      />

      <div className="relative w-full max-w-md bg-[#1A1A1A] border border-[#2A2A2A] rounded-3xl p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#FF7A00] -rotate-12 flex items-center justify-center shadow-[0_0_28px_rgba(255,122,0,0.4)] mb-5">
            <Zap className="w-8 h-8 text-[#111111] fill-[#111111]" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            <span className="text-white">Quick </span>
            <span className="text-[#FF7A00]">Byte</span>
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9E9E9E] mt-2">
            Kitchen &amp; Counter Staff Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#9E9E9E] mb-2">
              Staff Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#6E6E73] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@quickbyte.com"
                className="w-full h-12 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl pl-11 pr-4 text-sm text-white placeholder-[#6E6E73] outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-[0.12em] uppercase text-[#9E9E9E] mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#6E6E73] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter staff password"
                className="w-full h-12 bg-[#141414] border border-[#2A2A2A] focus:border-[#FF7A00] rounded-xl pl-11 pr-4 text-sm text-white placeholder-[#6E6E73] outline-none transition-colors"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs text-[#E5484D] bg-[#E5484D]/10 border border-[#E5484D]/40 rounded-xl px-3.5 py-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full h-12 rounded-full bg-[#FF7A00] hover:bg-[#ff8c1a] active:scale-[0.99] text-[#111111] font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-[0_0_24px_rgba(255,122,0,0.28)]"
          >
            <span>Sign In to Kitchen</span>
            <LogIn className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#2A2A2A] text-center">
          <p className="text-[11px] text-[#6E6E73]">
            Demo default: <span className="text-[#9E9E9E]">admin@quickbyte.com</span> /{' '}
            <span className="text-[#9E9E9E]">QuickByte@2026</span>
          </p>
        </div>
      </div>
    </div>
  );
}
