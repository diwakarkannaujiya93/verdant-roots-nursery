import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, count, size = 'sm' }) {
  const iconClass = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  const rounded = Math.round(Number(rating) || 0);

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded ? 'fill-amber-400 text-amber-400' : 'fill-stone-100 text-stone-300'
            }`}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-stone-500">({count})</span>
      )}
    </div>
  );
}
