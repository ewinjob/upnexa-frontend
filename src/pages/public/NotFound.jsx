import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { btnLight, btnPrimary } from '../../components/ui/buttonStyles.js';

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center py-20">
      <div className="mx-auto w-full max-w-3xl px-5 text-center sm:px-8">
        <div className="mx-auto flex h-16 w-16 rotate-[-6deg] items-center justify-center rounded-2xl border border-ink/10 bg-butter shadow-hard-sm">
          <Compass className="h-7 w-7" strokeWidth={2.2} />
        </div>

        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.22em] text-moss">
          404 · Wrong aisle
        </p>

        <h1 className="mt-4 font-display text-5xl font-semibold leading-[0.98] tracking-[-0.04em] sm:text-7xl">
          This page hasn&apos;t been{' '}
          <span className="italic text-moss">upgraded</span> yet.
        </h1>

        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink/65">
          The link may be old, or the page moved. Let&apos;s get you back to the good stuff.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/" className={btnPrimary}>
            <ArrowLeft className="h-4 w-4" strokeWidth={2.6} />
            Back to home
          </Link>
          <Link to="/shop" className={btnLight}>
            Browse the shop
            <ArrowRight className="h-4 w-4" strokeWidth={2.6} />
          </Link>
        </div>
      </div>
    </section>
  );
}
