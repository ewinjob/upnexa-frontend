import { useEffect, useId } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  maxWidth = 'max-w-lg',
  dismissible = true,
}) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape' && dismissible) onClose?.();
    }

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, dismissible]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={() => dismissible && onClose?.()}
        className="absolute inset-0 cursor-default bg-ink/60 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative max-h-[90vh] w-full ${maxWidth} overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-paper p-6 shadow-hard sm:p-7`}
      >
        <button
          type="button"
          onClick={() => dismissible && onClose?.()}
          disabled={!dismissible}
          aria-label="Close dialog"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-white text-ink transition-transform hover:-rotate-6 disabled:opacity-40"
        >
          <X className="h-4 w-4" strokeWidth={2.8} />
        </button>

        <h2
          id={titleId}
          className="pr-11 font-display text-2xl font-semibold leading-tight tracking-[-0.025em] sm:text-[1.75rem]"
        >
          {title}
        </h2>

        {description && (
          <p className="mt-2 text-sm leading-relaxed text-ink/60">{description}</p>
        )}

        {children && <div className="mt-5">{children}</div>}

        {footer && (
          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
