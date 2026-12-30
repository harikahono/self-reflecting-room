import { useState } from 'react';
import type { FormEvent } from 'react';
import InstagramIcon from '@/components/InstagramIcon';
import BackupFolderButton from '@/components/BackupFolderButton';

const INSTAGRAM_URL = 'https://www.instagram.com/slash.media.co.id/';

export default function Login({ onSignIn }: { onSignIn: (username: string, password: string) => Promise<string | null> }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    const err = await onSignIn(username, password);
    setSubmitting(false);
    if (err) {
      setError(err);
      setPassword('');
    }
  }

  return (
    <div className="grain relative flex h-full w-full items-center justify-center overflow-hidden bg-obsidian px-6">
      <div
        aria-hidden
        className="animate-breathe pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(232,229,223,0.05) 0%, rgba(232,229,223,0.015) 40%, transparent 70%)',
        }}
      />

      <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-sm">
        <p className="font-sans text-xs uppercase tracking-[0.35em] text-faint">SLASH// MEDIA PRESENT</p>
        <h1 className="mt-5 font-serif text-4xl font-light italic text-bone">Masuk dulu.</h1>

        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block font-sans text-[11px] uppercase tracking-[0.2em] text-ash">Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              className="w-full rounded-xl border border-bone/20 bg-transparent px-4 py-3 font-sans text-sm text-bone outline-none transition-colors placeholder:text-faint focus:border-bone/60"
              placeholder="room1"
            />
          </label>
          <label className="block">
            <span className="mb-2 block font-sans text-[11px] uppercase tracking-[0.2em] text-ash">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full rounded-xl border border-bone/20 bg-transparent px-4 py-3 font-sans text-sm text-bone outline-none transition-colors placeholder:text-faint focus:border-bone/60"
              placeholder="••••••••"
            />
          </label>
        </div>

        {error && (
          <p role="alert" className="mt-4 font-sans text-sm text-[#e0a3a3]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-8 w-full rounded-full bg-bone px-8 py-3 font-sans text-sm font-medium tracking-wide text-obsidian transition-all duration-300 hover:bg-white hover:shadow-[0_0_40px_-10px_rgba(232,229,223,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone disabled:opacity-50"
        >
          {submitting ? 'Membuka…' : 'Masuk'}
        </button>

        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 flex items-center justify-center gap-2 font-sans text-[11px] tracking-[0.2em] text-ash transition-colors hover:text-bone"
        >
          <InstagramIcon size={13} />
          @slash.media.co.id
        </a>

        <div className="mt-6 flex justify-center">
          <BackupFolderButton className="font-sans text-[10px] uppercase tracking-[0.25em] text-faint/70 transition-colors hover:text-ash focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-bone" />
        </div>
      </form>
    </div>
  );
}