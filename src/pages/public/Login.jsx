import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell.jsx';
import GoogleSignIn from '../../components/auth/GoogleSignIn.jsx';
import { Field, inputClass } from '../../components/ui/Field.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { btnPrimary } from '../../components/ui/buttonStyles.js';
import { roleHome, useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../utils/format.js';

export default function Login() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const target = user.role === 'customer' && from ? from : roleHome(user.role);
    return <Navigate to={target} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedIn = await login({ email: cleanEmail, password });
      toast.success(`Welcome back, ${loggedIn.name.split(' ')[0]}!`);

      const canReturn = from && from !== '/login' && from !== '/register';
      const target = loggedIn.role === 'customer' && canReturn ? from : roleHome(loggedIn.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not log you in. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoogleDone(loggedIn) {
    const canReturn = from && from !== '/login' && from !== '/register';
    const target = loggedIn.role === 'customer' && canReturn ? from : roleHome(loggedIn.role);
    navigate(target, { replace: true });
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Good to see you again."
      text="One door for every role. Customers, sellers and admins all sign in here, and we take you straight to the right desk."
      points={[
        'Customers: check out, track orders and cancel before packing',
        'Sellers: list upgraded products and follow every sale',
        'Admins: review listings and move orders forward',
      ]}
    >
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-moss">Log in</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Welcome back to UpNexa.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          Enter the details you signed up with. We&apos;ll open the right dashboard for your account.
        </p>

        <div className="mt-6">
          <GoogleSignIn onDone={handleGoogleDone} />
          <div className="mt-4 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink/40">
            <span className="h-px flex-1 bg-ink/10" />
            or use your email
            <span className="h-px flex-1 bg-ink/10" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-ink/10 bg-flame/15 px-4 py-3 text-sm font-bold leading-relaxed text-ink"
            >
              {error}
            </div>
          )}

          <Field label="Email address" htmlFor="login-email" required>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
              required
            />
          </Field>

          <Field label="Password" htmlFor="login-password" required>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                className={`${inputClass} pr-11`}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/45 transition-colors hover:text-ink"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={2.3} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={2.3} />
                )}
              </button>
            </div>
          </Field>

          <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-3.5`}>
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? 'Logging in…' : 'Log in to your account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm font-semibold text-ink/60">
          New to UpNexa?{' '}
          <Link
            to="/register"
            state={location.state}
            className="font-extrabold text-ink underline decoration-moss/50 decoration-2 underline-offset-4 transition-colors hover:text-moss"
          >
            Create an account
          </Link>
        </p>

        <p className="mt-5 rounded-2xl border border-dashed border-ink/12 bg-paper px-4 py-3 text-center text-xs font-semibold leading-relaxed text-ink/55">
          Sellers and admins use this same form — you&apos;ll land on your own workspace automatically.
        </p>
      </div>
    </AuthShell>
  );
}
