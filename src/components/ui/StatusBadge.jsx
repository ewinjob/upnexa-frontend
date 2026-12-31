import { ORDER_STATUS_META, PRODUCT_STATUS_META } from '../../constants/catalog.js';

export default function StatusBadge({ status, type = 'order', className = '' }) {
  const table = type === 'product' ? PRODUCT_STATUS_META : ORDER_STATUS_META;
  const meta = table[status] || { label: status || 'Unknown', badge: 'bg-ink/5 text-ink' };

  return (
    <span
      className={`inline-flex items-center rounded-full border border-ink/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] ${meta.badge} ${className}`}
    >
      {meta.label}
    </span>
  );
}
