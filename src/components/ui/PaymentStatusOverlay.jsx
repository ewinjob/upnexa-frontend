import { useEffect } from 'react';
import { CreditCard, RotateCcw } from 'lucide-react';
import { btnPrimary } from './buttonStyles.js';

const CONFETTI = [
  { tx: '96px', ty: '-6px', rot: '160deg', delay: '0.05s', color: 'var(--color-flame)', size: 10, round: true },
  { tx: '70px', ty: '46px', rot: '220deg', delay: '0.15s', color: 'var(--color-moss)', size: 8, round: false },
  { tx: '30px', ty: '86px', rot: '300deg', delay: '0s', color: 'var(--color-butter)', size: 9, round: true },
  { tx: '48px', ty: '-78px', rot: '120deg', delay: '0.2s', color: 'var(--color-berry)', size: 7, round: true },
  { tx: '-40px', ty: '82px', rot: '260deg', delay: '0.1s', color: 'var(--color-moss)', size: 9, round: true },
  { tx: '-72px', ty: '40px', rot: '200deg', delay: '0.22s', color: 'var(--color-flame)', size: 8, round: false },
  { tx: '-98px', ty: '-8px', rot: '140deg', delay: '0s', color: 'var(--color-mist)', size: 10, round: true },
  { tx: '-68px', ty: '-48px', rot: '180deg', delay: '0.16s', color: 'var(--color-butter)', size: 8, round: false },
  { tx: '4px', ty: '-92px', rot: '240deg', delay: '0.08s', color: 'var(--color-flame)', size: 7, round: true },
  { tx: '64px', ty: '-58px', rot: '320deg', delay: '0.02s', color: 'var(--color-ink)', size: 7, round: false },
  { tx: '-24px', ty: '-86px', rot: '160deg', delay: '0.18s', color: 'var(--color-moss)', size: 8, round: true },
  { tx: '88px', ty: '24px', rot: '280deg', delay: '0.12s', color: 'var(--color-butter)', size: 7, round: true },
];

function Processing({ amount, variant }) {
  const isCod = variant === 'cod';
  return (
    <>
      <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
        <span
          className="pay-pulse absolute inset-1 rounded-full bg-mist/80"
          aria-hidden="true"
        />
        <span className="relative flex h-24 w-24 items-center justify-center rounded-full border-[5px] border-paper-deep bg-white">
          <span
            className="pay-spinner absolute -inset-[5px] rounded-full border-[5px] border-transparent border-r-moss/40 border-t-moss"
            aria-hidden="true"
          />
          <CreditCard className="h-9 w-9 text-ink" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
      <h2 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
        {isCod ? 'Placing your order…' : 'Processing payment…'}
      </h2>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/55">
        {isCod
          ? 'Reserving your items. Please keep this window open.'
          : 'Securely confirming your card. Please keep this window open.'}
      </p>
      {amount && (
        <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3.5 py-1.5 text-xs font-extrabold text-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-moss" aria-hidden="true" />
          {isCod ? `Cash on delivery · ${amount}` : `Paying ${amount}`}
        </p>
      )}
    </>
  );
}

function Success({ amount, orderNumber, variant }) {
  const isCod = variant === 'cod';
  return (
    <>
      <div className="relative mx-auto h-28 w-28">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {CONFETTI.map((piece, index) => (
            <span
              key={index}
              className="pay-confetti-piece"
              style={{
                '--tx': piece.tx,
                '--ty': piece.ty,
                '--rot': piece.rot,
                '--delay': piece.delay,
                width: `${piece.size}px`,
                height: `${piece.size}px`,
                backgroundColor: piece.color,
                borderRadius: piece.round ? '9999px' : '3px',
              }}
            />
          ))}
        </div>
        <span className="pay-ring text-moss/60" aria-hidden="true" />
        <span className="pay-ring pay-ring-late text-flame" aria-hidden="true" />
        <div className="pay-badge relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-flame text-ink shadow-[0_18px_40px_-14px_rgba(74,47,216,0.55)]">
          <svg viewBox="0 0 24 24" className="h-14 w-14" fill="none" aria-hidden="true">
            <path
              className="pay-check"
              d="M5 12.6l4.2 4.2L19 7"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      <h2 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
        {isCod ? 'Order placed' : 'Payment successful'}
      </h2>
      <p className="mt-2 text-sm font-semibold leading-relaxed text-ink/55">
        {isCod
          ? amount
            ? `${amount} due on delivery.`
            : 'Pay in cash when your order arrives.'
          : amount
            ? `${amount} paid securely.`
            : 'Your payment went through.'}
      </p>
      {orderNumber && (
        <p className="mt-1 text-sm font-extrabold text-ink/70">
          Order <span className="whitespace-nowrap">{orderNumber}</span>
        </p>
      )}
      <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-paper-deep">
        <div className="pay-progress h-full w-full rounded-full bg-linear-to-r from-moss to-flame" />
      </div>
      <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink/40">
        Taking you to your order…
      </p>
    </>
  );
}

function Failed({ message, onRetry }) {
  return (
    <>
      <div className="relative mx-auto h-28 w-28">
        <span className="pay-ring text-berry/70" aria-hidden="true" />
        <div className="pay-badge-fail relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-berry text-paper shadow-[0_18px_40px_-14px_rgba(221,46,91,0.7)]">
          <svg viewBox="0 0 24 24" className="h-14 w-14" fill="none" aria-hidden="true">
            <path
              className="pay-cross"
              d="M7 7l10 10"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              className="pay-cross pay-cross-late"
              d="M17 7L7 17"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>
      <h2 className="mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
        Payment failed
      </h2>
      <p role="alert" className="mt-2 text-sm font-extrabold leading-relaxed text-ink">
        {message || 'Your card was declined.'}
      </p>
      <p className="mt-1.5 text-xs font-semibold leading-relaxed text-ink/50">
        No money was taken. Check your card details and try again.
      </p>
      <button type="button" onClick={onRetry} className={`${btnPrimary} mt-6 w-full py-3.5`}>
        <RotateCcw className="h-4 w-4" strokeWidth={2.6} />
        Try again
      </button>
    </>
  );
}

export default function PaymentStatusOverlay({
  status,
  variant = 'card',
  amount,
  orderNumber,
  message,
  onRetry,
}) {
  const open = status === 'processing' || status === 'success' || status === 'failed';

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="pay-overlay fixed inset-0 z-[95] flex items-center justify-center bg-ink/65 px-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-busy={status === 'processing'}
      aria-label={
        status === 'success'
          ? variant === 'cod'
            ? 'Order placed'
            : 'Payment successful'
          : status === 'failed'
            ? 'Payment failed'
            : 'Processing payment'
      }
    >
      <div className="pay-card relative w-full max-w-sm overflow-hidden rounded-[2.25rem] border border-ink/10 bg-white px-6 pb-8 pt-10 text-center shadow-hard sm:px-8">
        {status === 'processing' && <Processing amount={amount} variant={variant} />}
        {status === 'success' && (
          <Success amount={amount} orderNumber={orderNumber} variant={variant} />
        )}
        {status === 'failed' && <Failed message={message} onRetry={onRetry} />}
      </div>
    </div>
  );
}
