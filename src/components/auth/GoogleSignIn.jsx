import { useEffect, useId, useState } from 'react';
import { ChevronRight, Mail, ShieldCheck, UserRound, X } from 'lucide-react';
import { inputClass } from '../ui/Field.jsx';
import { Spinner } from '../ui/Spinner.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../utils/format.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_ACCOUNTS = [
  {
    name: 'Aarav Mehta',
    email: 'demo@upnexa.com',
    note: 'Demo customer · order history',
    avatarClass: 'bg-moss text-paper',
  },
  {
    name: 'Riya Sharma',
    email: 'tidydesk@upnexa.com',
    note: 'Demo seller · TidyDesk Co.',
    avatarClass: 'bg-butter text-ink',
  },
];

export function GoogleMark({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 18.9 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 40.4 44 35 44 24c0-1.3-.1-2.6-.4-3.9z"
      />
    </svg>
  );
}

export default function GoogleSignIn({ onDone, label = 'Continue with Google' }) {
  const { loginWithGoogle } = useAuth();
  const toast = useToast();
  const titleId = useId();

  const [open, setOpen] = useState(false);
  const [busyEmail, setBusyEmail] = useState('');
  const [error, setError] = useState('');
  const [manual, setManual] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualEmail, setManualEmail] = useState('');

  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !busyEmail) setOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, busyEmail]);

  function openChooser() {
    setError('');
    setManual(false);
    setBusyEmail('');
    setOpen(true);
  }

  function closeChooser() {
    if (busyEmail) return;
    setOpen(false);
  }

  async function signIn(profile) {
    if (busyEmail) return;
    setError('');
    setBusyEmail(profile.email);

    try {
      const loggedIn = await loginWithGoogle({ name: profile.name, email: profile.email });
      setOpen(false);
      toast.success(`Signed in as ${loggedIn.email} with Google.`);
      onDone?.(loggedIn);
    } catch (err) {
      setError(getErrorMessage(err, 'Google sign-in failed. Please try again.'));
    } finally {
      setBusyEmail('');
    }
  }

  function handleManualSubmit(event) {
    event.preventDefault();
    const name = manualName.trim();
    const email = manualEmail.trim().toLowerCase();

    if (name.length < 2) {
      setError('Please enter the name on your Google account.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    signIn({ name, email });
  }

  return (
    <>
      <button
        type="button"
        onClick={openChooser}
        className="inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-extrabold text-ink shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-ink/30 hover:shadow-hard"
      >
        <GoogleMark className="h-[18px] w-[18px]" />
        {label}
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close Google sign-in"
            tabIndex={-1}
            onClick={closeChooser}
            className="absolute inset-0 cursor-default bg-ink/60 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[1.5rem] border border-ink/10 bg-white p-6 shadow-hard sm:p-7"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <GoogleMark className="h-5 w-5" />
                <span className="text-[15px] font-bold text-ink/80">Sign in with Google</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-ink/10 bg-butter px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-ink">
                  Demo
                </span>
                <button
                  type="button"
                  onClick={closeChooser}
                  disabled={Boolean(busyEmail)}
                  aria-label="Close dialog"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-paper text-ink transition-transform hover:-rotate-6 disabled:opacity-40"
                >
                  <X className="h-4 w-4" strokeWidth={2.8} />
                </button>
              </div>
            </div>

            <h2
              id={titleId}
              className="mt-5 font-display text-2xl font-semibold tracking-[-0.02em]"
            >
              Choose an account
            </h2>
            <p className="mt-1 text-sm text-ink/60">
              to continue to <span className="font-extrabold text-ink">UpNexa</span>
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-berry/20 bg-berry/10 px-4 py-3 text-sm font-bold leading-relaxed text-berry"
              >
                {error}
              </div>
            )}

            <ul className="mt-5 space-y-2">
              {DEMO_ACCOUNTS.map((account) => {
                const busy = busyEmail === account.email;

                return (
                  <li key={account.email}>
                    <button
                      type="button"
                      onClick={() => signIn(account)}
                      disabled={Boolean(busyEmail)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-ink/10 bg-white p-3 text-left transition-all duration-200 hover:border-moss/40 hover:bg-paper disabled:pointer-events-none disabled:opacity-60"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-lg font-bold ${account.avatarClass}`}
                      >
                        {account.name.charAt(0)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold">{account.name}</span>
                        <span className="block truncate text-xs font-semibold text-ink/55">
                          {account.email}
                        </span>
                        <span className="mt-0.5 block truncate text-[10px] font-bold uppercase tracking-[0.1em] text-moss">
                          {account.note}
                        </span>
                      </span>
                      {busy ? (
                        <Spinner className="h-4 w-4 text-moss" />
                      ) : (
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-ink/35"
                          strokeWidth={2.6}
                        />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => {
                setManual((current) => !current);
                setError('');
              }}
              disabled={Boolean(busyEmail)}
              aria-expanded={manual}
              className="mt-2 flex w-full items-center gap-3 rounded-2xl border border-dashed border-ink/15 bg-paper p-3 text-left transition-colors hover:border-moss/40 hover:bg-white disabled:opacity-60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-white">
                <UserRound className="h-4 w-4" strokeWidth={2.3} />
              </span>
              <span className="flex-1 text-sm font-extrabold">Use another account</span>
              <ChevronRight
                className={`h-4 w-4 shrink-0 text-ink/35 transition-transform duration-200 ${manual ? 'rotate-90' : ''}`}
                strokeWidth={2.6}
              />
            </button>

            {manual && (
              <form
                onSubmit={handleManualSubmit}
                noValidate
                className="mt-3 space-y-3 rounded-2xl border border-ink/10 bg-paper p-4"
              >
                <div>
                  <label
                    htmlFor="google-demo-name"
                    className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink/60"
                  >
                    Full name
                  </label>
                  <input
                    id="google-demo-name"
                    type="text"
                    autoComplete="name"
                    value={manualName}
                    onChange={(event) => setManualName(event.target.value)}
                    placeholder="e.g. Neha Verma"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="google-demo-email"
                    className="mb-1.5 block text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink/60"
                  >
                    Google email
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                    <input
                      id="google-demo-email"
                      type="email"
                      autoComplete="email"
                      value={manualEmail}
                      onChange={(event) => setManualEmail(event.target.value)}
                      placeholder="you@gmail.com"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={Boolean(busyEmail)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-ink/10 bg-ink px-5 py-2.5 text-sm font-extrabold text-paper shadow-hard-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hard disabled:pointer-events-none disabled:opacity-50"
                >
                  {busyEmail ? (
                    <>
                      <Spinner className="h-4 w-4" />
                      Signing in…
                    </>
                  ) : (
                    'Continue'
                  )}
                </button>
              </form>
            )}

            <p className="mt-5 flex items-start gap-2 rounded-2xl border border-dashed border-ink/12 bg-paper px-3.5 py-3 text-[11px] font-semibold leading-relaxed text-ink/55">
              <ShieldCheck
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss"
                strokeWidth={2.4}
              />
              Simulated Google sign-in for this college project — no real Google account is
              contacted. New accounts are created as customers; existing UpNexa accounts sign
              in with their usual role.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
