export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card overflow-hidden animate-pulse">
          <div className="aspect-[4/5] bg-stone-200" />
          <div className="space-y-3 p-4">
            <div className="h-3 w-1/3 rounded bg-stone-200" />
            <div className="h-4 w-3/4 rounded bg-stone-200" />
            <div className="h-3 w-1/2 rounded bg-stone-200" />
            <div className="flex justify-between pt-2">
              <div className="h-5 w-1/3 rounded bg-stone-200" />
              <div className="h-9 w-24 rounded-full bg-stone-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
