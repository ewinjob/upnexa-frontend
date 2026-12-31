export default function PageHeading({ eyebrow, title, text, action }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-moss">{eyebrow}</p>
        )}
        <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]">
          {title}
        </h1>
        {text && (
          <p className="mt-3 text-sm leading-relaxed text-ink/60 sm:text-base">{text}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
