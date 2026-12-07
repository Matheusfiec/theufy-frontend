import { Check, X } from "lucide-react";
import { usePlayer } from "../contexts/PlayerContext";

export default function NowPlayingSidebar({ onClose, onAddSongToPlaylist }) {
  const { currentSong } = usePlayer();

  if (!currentSong) return null;

  const nomeMusica = currentSong.nome || "";
  const nomeArtista =
    currentSong.artista?.nome ||
    currentSong.album?.artista?.nome ||
    currentSong.album?.artist?.nome ||
    "Artista";
  const nomeContexto =
    currentSong.album?.titulo || currentSong.album?.nome || "Tocando agora";
  const capaUrl =
    currentSong.album?.capa_url ||
    currentSong.album?.capa_path ||
    "https://picsum.photos/seed/nowplaying/400/400";

  return (
    <aside className="hidden xl:flex w-80 2xl:w-96 flex-col bg-spotify-black my-2 mr-2 rounded-xl p-4 overflow-y-auto select-none border border-white/5 shrink-0">
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-sm font-bold text-white truncate">
          {nomeContexto}
        </span>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            title="Fechar painel Tocando agora"
            className="p-1.5 rounded-full text-spotify-subtext hover:text-white hover:bg-spotify-card transition"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="w-full aspect-square rounded-xl overflow-hidden shadow-[0_8px_28px_rgba(0,0,0,0.65)] bg-zinc-800 mb-4">
        <img
          src={capaUrl}
          alt={nomeMusica}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-extrabold text-white truncate leading-tight">
            {nomeMusica}
          </h2>
          <p className="text-sm text-spotify-subtext truncate mt-0.5">
            {nomeArtista}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onAddSongToPlaylist && onAddSongToPlaylist(currentSong)
          }
          title="Salvar na playlist"
          className="w-7 h-7 rounded-full bg-spotify-green hover:scale-105 text-black flex items-center justify-center shrink-0 transition"
        >
          <Check size={16} strokeWidth={3} />
        </button>
      </div>
    </aside>
  );
}
