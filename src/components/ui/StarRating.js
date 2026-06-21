'use client';

export default function StarRating({ rating, size = 'md', showCount = false, count = 0 }) {
  const sizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl',
    xl: 'text-4xl',
  };

  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars.push(
        <span
          key={i}
          className={`material-symbols-outlined ${sizes[size]} text-gold-rating`}
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          star
        </span>
      );
    } else if (i - rating < 1 && i - rating > 0) {
      stars.push(
        <span
          key={i}
          className={`material-symbols-outlined ${sizes[size]} text-gold-rating`}
          style={{ fontVariationSettings: "'FILL' 0.5" }}
        >
          star_half
        </span>
      );
    } else {
      stars.push(
        <span
          key={i}
          className={`material-symbols-outlined ${sizes[size]} text-surface-container-high`}
          style={{ fontVariationSettings: "'FILL' 1" }}
        >
          star
        </span>
      );
    }
  }

  return (
    <div className="flex items-center gap-1">
      {stars}
      {showCount && (
        <span className="text-secondary text-[14px] ml-1">
          ({count} {count === 1 ? 'Review' : 'Reviews'})
        </span>
      )}
    </div>
  );
}
