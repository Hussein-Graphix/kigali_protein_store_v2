import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  max?: number;
  size?: number;
  showCount?: boolean;
  count?: number;
}

export default function StarRating({ rating, max = 5, size = 14, showCount, count }: StarRatingProps) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.floor(rating);
        const half = !filled && i < rating;
        return (
          <Star
            key={i}
            size={size}
            className={filled || half ? 'text-amber-400' : 'text-zinc-600'}
            fill={filled ? '#fbbf24' : half ? 'url(#half)' : 'none'}
          />
        );
      })}
      {showCount && count !== undefined && (
        <span className="text-zinc-400 text-xs ml-1">({count})</span>
      )}
    </div>
  );
}
