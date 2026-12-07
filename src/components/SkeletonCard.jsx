export default function SkeletonCard() {
  return (
    <div className="bg-spotify-dark p-4 rounded-xl animate-pulse">
      <div className="w-full aspect-square bg-zinc-800 rounded-lg mb-4" />
      <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
      <div className="h-3 bg-zinc-800 rounded w-1/2" />
    </div>
  );
}
