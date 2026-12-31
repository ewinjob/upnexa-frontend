import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, ShoppingBag, Store } from 'lucide-react';
import AuthShell from '../../components/auth/AuthShell.jsx';
import GoogleSignIn from '../../components/auth/GoogleSignIn.jsx';
import { Field, inputClass } from '../../components/ui/Field.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { btnPrimary } from '../../components/ui/buttonStyles.js';
import { roleHome, useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getErrorMessage } from '../../utils/format.js';

const ROLE_OPTIONS = [
  {
    value: 'customer',
    title: 'Customer',
    text: 'Shop upgraded products',
    Icon: ShoppingBag,
  },
  {
    value: 'seller',
    title: 'Seller',
    text: 'List and sell your upgrades',
    Icon: Store,
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const from = location.state?.from;

  const [role, setRole] = useState(() =>
    searchParams.get('role') === 'seller' ? 'seller' : 'customer'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const target = user.role === 'customer' && from ? from : roleHome(user.role);
    return <Navigate to={target} replace />;
  }

  function validate() {
    if (name.trim().length < 2) return 'Please enter your full name.';
    if (!EMAIL_PATTERN.test(email.trim())) return 'Please enter a valid email address.';
    if (role === 'seller' && shopName.trim().length < 2) {
      return 'Please enter a shop name for your storefront.';
    }
    if (password.length < 8) return 'Password must be at least 8 characters long.';
    if (password !== confirmPassword) return 'The two passwords do not match.';
    return '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        phone: phone.trim(),
      };
      if (role === 'seller') payload.shopName = shopName.trim();

      const created = await register(payload);
      toast.success(
        created.role === 'seller'
          ? 'Your seller account is ready. Add your first upgraded product!'
          : `Welcome to UpNexa, ${created.name.split(' ')[0]}!`
      );

      const canReturn = from && from !== '/login' && from !== '/register';
      const target = created.role === 'customer' && canReturn ? from : roleHome(created.role);
      navigate(target, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create your account. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  const isSeller = role === 'seller';

  function handleGoogleDone(loggedIn) {
    const canReturn = from && from !== '/login' && from !== '/register';
    const target = loggedIn.role === 'customer' && canReturn ? from : roleHome(loggedIn.role);
    navigate(target, { replace: true });
  }

  return (
    <AuthShell
      eyebrow="Join UpNexa"
      title={isSeller ? 'Turn plain products into better ones.' : 'Create an account and check out in seconds.'}
      text={
        isSeller
          ? 'Open your shop, add the upgrades that make your product worth choosing, and track every sale from one simple studio.'
          : 'Browsing is open to everyone. A free customer account lets you check out, follow your orders and cancel before they are packed.'
      }
      points={
        isSeller
          ? [
              'One clean listing with every upgrade explained',
              'Admin review before your product goes live',
              'Orders, units sold and revenue in your dashboard',
            ]
          : [
              'Fill your cart as a visitor, order when you are ready',
              'Free delivery on items worth ₹999 or more',
              'Track, review and cancel orders from your account',
            ]
      }
    >
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-moss">Create account</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Let&apos;s get you set up.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          Choose how you want to use UpNexa, then fill in your details.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value;
            const Icon = option.Icon;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setRole(option.value)}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                  selected
                    ? 'border-transparent bg-flame text-ink shadow-hard-sm'
                    : 'border-ink/10 bg-white text-ink hover:border-moss/40'
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-ink/10 ${
                    selected ? 'bg-ink text-paper' : 'bg-paper text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={2.4} />
                </span>
                <span>
                  <span className="block text-sm font-extrabold">{option.title}</span>
                  <span
                    className={`mt-0.5 block text-[11px] font-semibold leading-snug ${
                      selected ? 'text-ink/70' : 'text-ink/50'
                    }`}
                  >
                    {option.text}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {isSeller ? (
          <p className="mt-5 rounded-2xl border border-dashed border-ink/12 bg-paper px-4 py-3 text-xs font-semibold leading-relaxed text-ink/55">
            Seller accounts are created with the form below so you can set your shop name.
            Google sign-up is available for customer accounts.
          </p>
        ) : (
          <div className="mt-5">
            <GoogleSignIn onDone={handleGoogleDone} label="Sign up with Google" />
            <div className="mt-4 flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-ink/40">
              <span className="h-px flex-1 bg-ink/10" />
              or sign up with email
              <span className="h-px flex-1 bg-ink/10" />
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-2xl border border-ink/10 bg-flame/15 px-4 py-3 text-sm font-bold leading-relaxed text-ink"
            >
              {error}
            </div>
          )}

          <Field label="Full name" htmlFor="register-name" required>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Riya Sharma"
              className={inputClass}
              required
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email address" htmlFor="register-email" required>
              <input
                id="register-email"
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

            <Field label="Phone" htmlFor="register-phone" hint="Optional, helps with delivery.">
              <input
                id="register-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="98765 43210"
                className={inputClass}
              />
            </Field>
          </div>

          {isSeller && (
            <Field
              label="Shop name"
              htmlFor="register-shop"
              hint="Shown on every product you list."
              required
            >
              <input
                id="register-shop"
                name="shopName"
                type="text"
                autoComplete="organization"
                value={shopName}
                onChange={(event) => setShopName(event.target.value)}
                placeholder="e.g. Arjun Upgrades"
                className={inputClass}
                required
              />
            </Field>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Password" htmlFor="register-password" hint="At least 8 characters." required>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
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

            <Field label="Confirm password" htmlFor="register-confirm" required>
              <input
                id="register-confirm"
                name="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat password"
                className={inputClass}
                required
              />
            </Field>
          </div>

          <button type="submit" disabled={submitting} className={`${btnPrimary} w-full py-3.5`}>
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting
              ? 'Creating your account…'
              : isSeller
                ? 'Create my seller account'
                : 'Create my customer account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm font-semibold text-ink/60">
          Already have an account?{' '}
          <Link
            to="/login"
            state={location.state}
            className="font-extrabold text-ink underline decoration-moss/50 decoration-2 underline-offset-4 transition-colors hover:text-moss"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
