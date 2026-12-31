import { Check, Sparkles } from 'lucide-react';

export default function AuthShell({ eyebrow, title, text, points = [], children }) {
  return (
    <section className="relative overflow-hidden py-10 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-moss/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-flame/50 blur-3xl"
      />

      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8 lg:px-10">
        <div className="overflow-hidden rounded-[2.25rem] border border-ink/10 bg-white shadow-hard">
          <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
            <aside className="dark-texture relative flex flex-col justify-between gap-10 overflow-hidden border-b border-ink/10 p-8 text-paper sm:p-10 lg:border-b-0 lg:border-r-2 lg:p-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border-[2.5rem] border-paper/[0.06]"
              />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-paper/20 bg-paper/10 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-flame">
                  <Sparkles className="h-3.5 w-3.5" />
                  {eyebrow}
                </span>
                <h2 className="mt-6 max-w-md font-display text-4xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-5xl">
                  {title}
                </h2>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-paper/65">{text}</p>
              </div>

              {points.length > 0 && (
                <ul className="relative space-y-3.5">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-flame text-ink">
                        <Check className="h-3 w-3" strokeWidth={3.4} />
                      </span>
                      <span className="text-sm font-semibold leading-snug text-paper/85">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </aside>

            <div className="p-6 sm:p-10 lg:p-12">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
