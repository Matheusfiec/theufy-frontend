import { Play, Pause, Plus } from "lucide-react";
import { usePlayer } from "../contexts/PlayerContext";
import { formatDuration, formatDateBR } from "../utils/formatters";

export default function SongRow({
  song,
  index,
  songList = [],
  onAddToPlaylist,
}) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const isActive = currentSong?.id === song.id;

  return (
    <div
      onClick={() => playSong(song, songList)}
      className={`group grid grid-cols-[32px_1fr_auto] md:grid-cols-[36px_2fr_1.2fr_110px_80px] items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition ${
        isActive ? "bg-white/10" : "hover:bg-white/5"
      }`}
    >
      <div className="flex items-center justify-center text-sm text-spotify-subtext">
        {isActive && isPlaying ? (
          <Pause size={15} className="text-spotify-green" />
        ) : (
          <>
            <span
              className={`group-hover:hidden ${isActive ? "text-spotify-green font-bold" : ""}`}
            >
              {index + 1}
            </span>
            <Play
              size={15}
              className="hidden group-hover:block text-white"
              fill="currentColor"
            />
          </>
        )}
      </div>

      <div className="flex items-center gap-3 min-w-0">
        <img
          src={
            song.album?.capa_url || "https://picsum.photos/seed/song/100/100"
          }
          alt={song.nome}
          className="w-10 h-10 rounded object-cover bg-zinc-800 shrink-0"
        />
        <div className="min-w-0">
          <p
            className={`text-sm font-medium truncate ${isActive ? "text-spotify-green" : "text-white"}`}
          >
            {song.nome}
          </p>
          <p className="text-xs text-spotify-subtext truncate">
            {song.album?.artista?.nome || "Artista desconhecido"}
          </p>
        </div>
      </div>

      <span className="hidden md:block text-xs text-spotify-subtext truncate">
        {song.album?.titulo || "Single"}
      </span>

      <span className="hidden md:block text-xs text-spotify-subtext">
        {formatDateBR(song.criado_em)}
      </span>

      <div className="flex items-center justify-end gap-3">
        {onAddToPlaylist && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToPlaylist(song);
            }}
            title="Adicionar à playlist"
            className="opacity-0 group-hover:opacity-100 text-spotify-subtext hover:text-white p-1 rounded transition"
          >
            <Plus size={16} />
          </button>
        )}
        <span className="text-xs text-spotify-subtext tabular-nums">
          {formatDuration(song.duracao_segundos)}
        </span>
      </div>
    </div>
  );
}
