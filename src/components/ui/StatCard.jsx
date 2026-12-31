const ACCENTS = {
  flame: 'bg-flame text-ink',
  butter: 'bg-butter text-ink',
  moss: 'bg-moss text-paper',
  mist: 'bg-mist text-ink',
  ink: 'bg-ink text-paper',
};

export default function StatCard({ label, value, hint, Icon, accent = 'paper' }) {
  return (
    <div className="flex h-full flex-col justify-between gap-5 rounded-[1.5rem] border border-ink/10 bg-white p-5 shadow-hard-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-ink/50">
          {label}
        </p>
        {Icon && (
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-ink/10 ${
              ACCENTS[accent] || 'bg-paper text-ink'
            }`}
          >
            <Icon className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
          </span>
        )}
      </div>
      <div>
        <p className="font-display text-[1.9rem] font-semibold leading-none tracking-[-0.03em] sm:text-[2.1rem]">
          {value}
        </p>
        {hint && <p className="mt-2 text-xs font-semibold leading-relaxed text-ink/50">{hint}</p>}
      </div>
    </div>
  );
}
