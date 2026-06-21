'use client';

export default function Badge({ type = 'available', children }) {
  const styles = {
    available: 'bg-emerald-500/10 text-emerald-700 border-emerald-200',
    verified: 'badge-verified',
    'top-pro': 'badge-top-pro',
    premium: 'bg-primary/10 text-primary',
    status: 'bg-primary text-white',
    scheduled: 'bg-surface-container-high text-on-surface',
    earning: 'bg-emerald-500/10 text-emerald-700',
    withdrawal: 'bg-secondary-container text-secondary',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide ${
        styles[type] || styles.available
      }`}
      style={{ fontFamily: 'var(--font-label)' }}
    >
      {type === 'available' && (
        <span className="w-2 h-2 rounded-full bg-emerald-500 pulse-green mr-1.5"></span>
      )}
      {children}
    </span>
  );
}
