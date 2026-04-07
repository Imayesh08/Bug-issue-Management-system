export default function Skeleton({ className='' }) {
  return <div className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded-xl ${className}`} />;
}
export function CardSkeleton() {
  return (
    <div className="card space-y-3">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
    </div>
  );
}
export function TableSkeleton({ rows=5 }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
        <Skeleton className="h-5 w-32" />
      </div>
      <div className="divide-y divide-zinc-50 dark:divide-zinc-800/50">
        {[...Array(rows)].map((_,i) => (
          <div key={i} className="px-6 py-4 flex items-center gap-4">
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
