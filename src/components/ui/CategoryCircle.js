'use client';

export default function CategoryCircle({ category, isActive, onClick }) {
  return (
    <button
      className="flex flex-col items-center gap-2 shrink-0 group"
      onClick={() => onClick?.(category.id)}
    >
      <div
        className={`w-20 h-20 rounded-full bg-white border flex items-center justify-center shadow-sm transition-all ${
          isActive
            ? 'border-primary text-primary shadow-md'
            : 'border-outline-variant group-hover:border-primary group-hover:text-primary'
        }`}
      >
        <span className="material-symbols-outlined text-3xl">{category.icon}</span>
      </div>
      <span
        className={`text-[12px] font-semibold transition-colors ${
          isActive
            ? 'text-primary'
            : 'text-on-secondary-fixed-variant group-hover:text-primary'
        }`}
        style={{ fontFamily: 'var(--font-label)', letterSpacing: '0.05em' }}
      >
        {category.name}
      </span>
    </button>
  );
}
