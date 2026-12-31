import { Compass } from 'lucide-react';

export default function EmptyState({
  Icon = Compass,
  eyebrow,
  title,
  text,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center rounded-[2rem] border border-dashed border-ink/20 bg-white/70 px-6 py-14 text-center sm:px-10 ${className}`}
    >
      <span className="flex h-14 w-14 -rotate-6 items-center justify-center rounded-2xl border border-ink/10 bg-butter text-ink shadow-hard-sm">
        <Icon className="h-6 w-6" strokeWidth={2.2} aria-hidden="true" />
      </span>
      {eyebrow && (
        <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.2em] text-moss">
          {eyebrow}
        </p>
      )}
      <h2 className="mt-2 max-w-lg font-display text-3xl font-semibold leading-[1.05] tracking-[-0.03em]">
        {title}
      </h2>
      {text && (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/60 sm:text-[15px]">{text}</p>
      )}
      {action && <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}
