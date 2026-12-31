const base =
  'inline-flex items-center justify-center gap-2 rounded-full border border-ink/10 px-5 py-2.5 text-sm font-extrabold transition-all duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50';

const smallBase =
  'inline-flex items-center justify-center gap-1.5 rounded-full border border-ink/10 px-3.5 py-1.5 text-xs font-extrabold transition-all duration-200 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-50';

export const btnPrimary = `${base} bg-flame text-ink shadow-hard-sm hover:shadow-hard-flame`;

export const btnDark = `${base} bg-ink text-paper shadow-hard-sm hover:shadow-hard`;

export const btnDanger = `${base} bg-berry text-paper shadow-hard-sm hover:shadow-hard`;

export const btnLight = `${base} bg-white text-ink shadow-hard-sm hover:bg-paper hover:shadow-hard`;

export const btnMoss = `${base} bg-moss text-paper shadow-hard-sm hover:shadow-hard`;

export const btnSmallPrimary = `${smallBase} bg-flame text-ink shadow-hard-sm hover:shadow-hard-flame`;

export const btnSmallLight = `${smallBase} bg-white text-ink shadow-hard-sm hover:bg-paper hover:shadow-hard`;

export const btnSmallDark = `${smallBase} bg-ink text-paper shadow-hard-sm hover:shadow-hard`;

export const btnSmallMoss = `${smallBase} bg-moss text-paper shadow-hard-sm hover:shadow-hard`;
