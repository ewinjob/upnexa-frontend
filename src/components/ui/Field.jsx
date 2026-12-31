import { ChevronDown } from 'lucide-react';

export const inputClass =
  'w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm font-semibold text-ink shadow-[inset_0_1px_2px_rgba(18,20,58,0.04)] placeholder:font-medium placeholder:text-ink/35 transition-all focus:border-moss focus:outline-none focus:ring-4 focus:ring-moss/15 disabled:cursor-not-allowed disabled:bg-paper-deep/60 disabled:opacity-70';

export function Field({ label, htmlFor, hint, error, required, children, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink/60"
      >
        {label}
        {required && <span className="text-moss">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-bold text-berry">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs font-medium leading-relaxed text-ink/45">{hint}</p>
      ) : null}
    </div>
  );
}

export function Select({ className = '', children, ...props }) {
  return (
    <div className="relative">
      <select className={`${inputClass} appearance-none pr-9 ${className}`} {...props}>
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50"
        strokeWidth={2.5}
        aria-hidden="true"
      />
    </div>
  );
}
