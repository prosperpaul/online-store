interface StarRatingProps {
  rating: number;
  reviews: number;
}

export default function StarRating({ rating, reviews }: StarRatingProps) {
  if (reviews === 0) {
    return <span className="text-gray-400 text-xs">No reviews yet</span>;
  }

  const percent = (Math.min(5, Math.max(0, rating)) / 5) * 100;

  return (
    <div className="flex items-center gap-2">
      <span
        role="img"
        aria-label={`Rated ${rating} out of 5`}
        className="relative inline-block whitespace-nowrap text-sm leading-none text-gray-300"
      >
        <span aria-hidden="true">★★★★★</span>
        {/* Gold copy clipped to the rating, so 4.5 fills four and a half stars */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 overflow-hidden text-yellow-400"
          style={{ width: `${percent}%` }}
        >
          ★★★★★
        </span>
      </span>
      <span className="text-gray-400 text-xs">
        {rating} ({reviews})
      </span>
    </div>
  );
}
