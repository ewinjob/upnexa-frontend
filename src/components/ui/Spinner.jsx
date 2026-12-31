import { ArrowUpRight, Loader2 } from 'lucide-react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin ${className}`} strokeWidth={2.6} aria-hidden="true" />;
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center" role="status">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ink/10 bg-flame text-ink shadow-hard-sm">
        <Spinner />
      </span>
      <p className="text-sm font-bold text-ink/60">{label}</p>
    </div>
  );
}

export function FullScreenLoader({ label = 'Checking your account…' }) {
  return (
    <div
      className="paper-texture flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center"
      role="status"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-ink/10 bg-ink text-flame">
        <ArrowUpRight className="h-6 w-6" strokeWidth={2.8} aria-hidden="true" />
      </span>
      <span className="inline-flex items-center gap-2 text-sm font-bold text-ink/65">
        <Spinner className="h-4 w-4" />
        {label}
      </span>
    </div>
  );
}
