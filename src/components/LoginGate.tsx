// src/components/LoginGate.tsx
// Lightweight client-side access gate for Regin Corrigo Training Lab.
// Validates against a SHA-256 credential digest so plaintext secrets are not embedded in UI code.

import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, LogIn, Sun, Moon, Languages, ShieldAlert } from 'lucide-react';
import type { Language } from '../types/training';

// SHA-256 of `${username.trim().toLowerCase()}::${password}` (one entry per allowed account)
const EXPECTED_CREDENTIAL_HASHES: string[] = [
  '2b44f7e2ebc0e0c70c17171ba3f3387740bfd261837d7ac81235a40c5dbfe0ce',
  '6f8fe5b756d3afbbdb7456585309e94ae589add2bdc24594a765b9d5bb5d6d9d',
];

export const AUTH_STORAGE_KEY = 'regin-corrigo-auth-session-v1';

interface LoginGateProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onAuthenticated: (username: string, remember: boolean) => void;
}

/**
 * Pure-JS SHA-256 fallback used only when Web Crypto subtle digest is unavailable
 * (for example in non-HTTPS plain LAN HTTP contexts).
 */
function sha256FallbackHex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  const w = new Uint32Array(64);

  for (let i = 0; i < paddedLen; i += 64) {
    for (let t = 0; t < 16; t++) w[t] = view.getUint32(i + t * 4, false);
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H).map((v) => v.toString(16).padStart(8, '0')).join('');
}

async function computeDigestHex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return sha256FallbackHex(text);
}

export const LoginGate: React.FC<LoginGateProps> = ({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  onAuthenticated,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMsg(
        lang === 'lv'
          ? 'Ievadi gan lietotājvārdu, gan paroli.'
          : 'Please enter both username and password.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const candidate = `${cleanUser.toLowerCase()}::${password}`;
      const digest = await computeDigestHex(candidate);
      if (EXPECTED_CREDENTIAL_HASHES.includes(digest)) {
        onAuthenticated(cleanUser.toUpperCase(), rememberMe);
      } else {
        setErrorMsg(
          lang === 'lv'
            ? 'Nepareizs lietotājvārds vai parole.'
            : 'Invalid username or password.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`min-h-screen flex flex-col justify-between p-4 transition-colors ${
        theme === 'light'
          ? 'bg-slate-100 text-slate-900'
          : 'bg-gradient-to-br from-slate-950 via-[#071326] to-slate-950 text-slate-100'
      }`}
    >
      {/* Top Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-200 hover:border-slate-500 cursor-pointer transition"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              <span>{lang === 'lv' ? 'Gaišais' : 'Light'}</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-sky-400" />
              <span>{lang === 'lv' ? 'Tumšais' : 'Dark'}</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-1 rounded-lg bg-slate-900 border border-slate-700 p-1">
          <Languages className="w-3.5 h-3.5 text-slate-400 ml-1 mr-0.5" />
          {(['lv', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onChangeLang(code)}
              className={`px-2 py-0.5 rounded text-xs font-mono font-bold uppercase cursor-pointer transition ${
                lang === code
                  ? 'bg-[#009a44] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      {/* Center Login Card */}
      <div className="max-w-md w-full mx-auto my-auto">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/95 shadow-2xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#009a44] flex items-center justify-center font-black text-xl text-white tracking-tighter shadow-lg shadow-emerald-950/60 shrink-0">
              RC
            </div>
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">
                Regin Corrigo Training Lab
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {lang === 'lv'
                  ? 'Tehniķu mācību vide & AHU BMS simulators'
                  : 'Technician Training Portal & AHU BMS Simulator'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="corrigo-login-user"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                {lang === 'lv' ? 'Lietotājvārds' : 'Username'}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="corrigo-login-user"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={lang === 'lv' ? 'Ievadi lietotājvārdu' : 'Enter username'}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="corrigo-login-pass"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                {lang === 'lv' ? 'Parole' : 'Password'}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="corrigo-login-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-600 accent-[#009a44] cursor-pointer"
              />
              <span>
                {lang === 'lv'
                  ? 'Saglabāt pieslēgšanos šajā pārlūkā'
                  : 'Keep signed in on this browser'}
              </span>
            </label>

            {errorMsg && (
              <div className="rounded-xl bg-rose-950/70 border border-rose-500/50 px-3 py-2 flex items-center gap-2 text-xs text-rose-200">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#009a44] hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-sm shadow-lg shadow-emerald-950/50 cursor-pointer transition"
            >
              <LogIn className="w-4 h-4" />
              <span>{lang === 'lv' ? 'Ieiet sistēmā' : 'Sign In'}</span>
            </button>
          </form>
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-500 pb-2">
        Regin Corrigo Ardo 28 I/O &amp; HVAC Automation Lab
      </p>
    </div>
  );
};
