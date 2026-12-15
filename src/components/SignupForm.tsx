'use client';

import { useEffect, useId, useState, type FormEvent } from 'react';
import { IoMdSend } from 'react-icons/io';

type Result = { code: string | null; offer: string | null };

/** Loads the current sign-up offer (if any) once per page. */
export function useSignupOffer() {
  const [offer, setOffer] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    fetch('/api/subscribe')
      .then((r) => r.json())
      .then((d) => alive && setOffer(d.offer ?? null))
      .catch(() => alive && setOffer(null));
    return () => {
      alive = false;
    };
  }, []);
  return offer;
}

export default function SignupForm({ tone }: { tone: 'dark' | 'light' }) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'saving' | 'error'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('saving');
    setError('');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? 'Something went wrong. Please try again.');
        setStatus('error');
        return;
      }
      setResult({ code: data.code, offer: data.offer });
      setStatus('idle');
    } catch {
      setError('Could not reach the server. Please try again.');
      setStatus('error');
    }
  };

  const dark = tone === 'dark';
  const muted = dark ? 'text-gray-400' : 'text-gray-600';

  if (result) {
    return (
      <div role="status" className="space-y-3">
        <p className="font-medium">You&apos;re on the list.</p>
        {result.code && (
          <>
            <p className={`text-sm ${muted}`}>Use this code at checkout for {result.offer}:</p>
            <div className="flex items-center gap-2">
              <code
                className={`font-mono text-lg font-bold tracking-wider px-3 py-1.5 border-2 border-dashed ${
                  dark ? 'border-gray-500' : 'border-black'
                }`}
              >
                {result.code}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(result.code!).then(() => setCopied(true)).catch(() => {});
                }}
                className={`text-sm underline ${dark ? 'hover:text-gray-300' : 'hover:text-primary'}`}
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id} className="sr-only">Email address</label>
      <div className={`relative w-full ${dark ? 'max-w-[240px]' : 'max-w-md'}`}>
        <input
          id={id}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          aria-invalid={status === 'error' || undefined}
          aria-describedby={status === 'error' ? `${id}-error` : undefined}
          className={
            dark
              ? 'w-full bg-transparent border border-gray-600 rounded py-2.5 pl-4 pr-11 text-sm outline-none focus:border-gray-300 transition'
              : 'w-full bg-white border-2 border-black py-3.5 pl-4 pr-14 text-base outline-none focus:border-primary transition'
          }
        />
        <button
          type="submit"
          disabled={status === 'saving'}
          aria-label="Sign up"
          className={`absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center transition disabled:opacity-50 ${
            dark ? 'text-gray-400 hover:text-white' : 'text-black hover:text-primary'
          }`}
        >
          <IoMdSend size={20} />
        </button>
      </div>
      {status === 'error' && (
        <p id={`${id}-error`} className={`text-sm mt-2 ${dark ? 'text-red-400' : 'text-red-600'}`}>
          {error}
        </p>
      )}
    </form>
  );
}
