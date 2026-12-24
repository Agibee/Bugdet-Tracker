import { useState } from 'react';
import { Moon, Sun, Wallet } from 'lucide-react';
import { supabase } from './lib/supabase.js';

function ThemeButton({ theme, onToggleTheme }) {
  return (
    <button
      type="button"
      onClick={onToggleTheme}
      aria-label={`Aktifkan mode ${theme === 'dark' ? 'terang' : 'gelap'}`}
      className="rounded-xl border border-slate-300 bg-white p-2 text-slate-600 transition hover:bg-slate-50"
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export function SupabaseSetup({ theme, onToggleTheme }) {
  return (
    <div className={`app-shell theme-${theme} flex min-h-screen items-center justify-center px-4 py-10 text-slate-900`}>
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="mb-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold">Hubungkan Budget Agib</h1>
              <p className="text-sm text-slate-500">Sambungkan project Supabase untuk mulai.</p>
            </div>
          </div>
          <ThemeButton theme={theme} onToggleTheme={onToggleTheme} />
        </div>
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-6 text-slate-600">
          <li>Buka file <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.example</code>, lalu salin menjadi <code className="rounded bg-slate-100 px-1.5 py-0.5">.env.local</code>.</li>
          <li>Isi <code className="rounded bg-slate-100 px-1.5 py-0.5">VITE_SUPABASE_URL</code> dan <code className="rounded bg-slate-100 px-1.5 py-0.5">VITE_SUPABASE_PUBLISHABLE_KEY</code> dari Supabase Project Settings → API Keys.</li>
          <li>Jalankan SQL di <code className="rounded bg-slate-100 px-1.5 py-0.5">supabase/schema.sql</code> melalui Supabase SQL Editor, lalu mulai ulang server Vite.</li>
        </ol>
        <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
          Jangan gunakan atau bagikan secret/service_role key. Publishable key aman untuk aplikasi web hanya jika aturan RLS sudah aktif.
        </p>
      </section>
    </div>
  );
}

export function AuthGate({ theme, onToggleTheme, authError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');

    let result;
    try {
      result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    } catch (requestError) {
      setError(requestError.message || 'Koneksi ke Supabase gagal.');
      setBusy(false);
      return;
    }

    setBusy(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
  };

  return (
    <div className={`app-shell theme-${theme} flex min-h-screen items-center justify-center px-4 py-10 text-slate-900`}>
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="mb-7 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">Budget Agib</p>
              <h1 className="text-xl font-extrabold">Selamat datang</h1>
            </div>
          </div>
          <ThemeButton theme={theme} onToggleTheme={onToggleTheme} />
        </div>

        <p className="mb-5 text-sm text-slate-500">
          Masuk untuk mengakses data budget yang tersimpan di cloud.
        </p>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email aktif</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              placeholder="nama@email.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Kata sandi</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              placeholder="Kata sandi akun"
            />
          </div>

          {(error || authError) && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              {error || authError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </section>
    </div>
  );
}

export function SupabaseLoading({ theme, message = 'Memuat data tersimpan...' }) {
  return (
    <div className={`app-shell theme-${theme} flex min-h-screen items-center justify-center px-4 text-slate-900`}>
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm font-medium text-slate-600 shadow-lg">
        {message}
      </div>
    </div>
  );
}

export function SupabaseDataError({ theme, message, onRetry }) {
  return (
    <div className={`app-shell theme-${theme} flex min-h-screen items-center justify-center px-4 text-slate-900`}>
      <section className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <h1 className="text-xl font-bold">Data cloud belum bisa dimuat</h1>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <p className="mt-3 text-sm text-slate-600">
          Pastikan <code className="rounded bg-slate-100 px-1">supabase/schema.sql</code> sudah dijalankan di SQL Editor.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Coba lagi
        </button>
      </section>
    </div>
  );
}

