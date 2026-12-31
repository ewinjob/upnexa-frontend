import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function Logo({ tone = 'ink', onClick }) {
  const onDark = tone === 'paper';

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="UpNexa home"
      className="group inline-flex items-center gap-2.5"
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:-rotate-6 ${
          onDark
            ? 'border-transparent bg-flame text-ink'
            : 'border-transparent bg-ink text-flame'
        }`}
      >
        <ArrowUpRight className="h-5 w-5" strokeWidth={2.8} />
      </span>
      <span
        className={`font-display text-[1.65rem] font-bold leading-none tracking-[-0.045em] ${
          onDark ? 'text-paper' : 'text-ink'
        }`}
      >
        upnexa<span className={onDark ? 'text-flame' : 'text-moss'}>.</span>
      </span>
    </Link>
  );
}
