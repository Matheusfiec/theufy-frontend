export function AlbumGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-spotify-card/60 p-4 rounded-xl animate-pulse space-y-3"
        >
          <div className="w-full aspect-square rounded-lg bg-zinc-700/70" />
          <div className="h-4 w-3/4 rounded bg-zinc-700/70" />
          <div className="h-3 w-1/2 rounded bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}

export function SongListSkeleton({ count = 6 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4 p-2.5 rounded-lg bg-spotify-dark/60 animate-pulse"
        >
          <div className="flex items-center gap-3.5 flex-1 min-w-0">
            <div className="w-12 h-12 rounded bg-zinc-700/70 shrink-0" />
            <div className="space-y-2 flex-1 max-w-xs">
              <div className="h-4 w-3/4 rounded bg-zinc-700/70" />
              <div className="h-3 w-1/2 rounded bg-zinc-800" />
            </div>
          </div>
          <div className="h-7 w-20 rounded-full bg-zinc-700/70 shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function PlaylistDetailsSkeleton() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-pulse">
      {/* Cabeçalho da Playlist */}
      <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 w-full">
          <div className="w-44 h-44 rounded-lg bg-zinc-700/70 shrink-0" />
          <div className="space-y-3 flex-1 w-full max-w-md">
            <div className="h-3 w-16 rounded bg-zinc-800" />
            <div className="h-10 w-3/4 rounded bg-zinc-700/70" />
            <div className="h-3 w-1/2 rounded bg-zinc-800" />
          </div>
        </div>
        <div className="w-12 h-12 rounded-full bg-zinc-700/70 shrink-0" />
      </div>

      {/* Linhas de Músicas */}
      <SongListSkeleton count={5} />
    </div>
  );
}
