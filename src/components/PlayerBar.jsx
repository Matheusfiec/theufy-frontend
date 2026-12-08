import {
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
  Maximize2,
} from "lucide-react";
import { usePlayer } from "../contexts/PlayerContext";
import { formatDuration } from "../utils/formatters";
import PlayButton from "./PlayButton";

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    setVolume,
    setIsFullscreen,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
  } = usePlayer();

  return (
    <footer className="h-24 bg-black border-t border-white/10 px-4 md:px-6 flex items-center justify-between gap-4 select-none z-30">
      <div className="flex items-center gap-3 w-1/3 min-w-0">
        {currentSong ? (
          <>
            <img
              src={
                currentSong.album?.capa_url ||
                "https://picsum.photos/seed/now/100/100"
              }
              alt={currentSong.nome}
              className="w-14 h-14 rounded-md object-cover bg-zinc-800 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {currentSong.nome}
              </p>
              <p className="text-xs text-spotify-subtext truncate">
                {currentSong.album?.artista?.nome || "Artista THEUfy"}
              </p>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3 text-spotify-subtext">
            <div className="w-12 h-12 rounded bg-spotify-card flex items-center justify-center">
              <Music size={20} />
            </div>
            <span className="text-xs hidden sm:inline">
              Escolha uma música para tocar
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-1.5 w-1/3 max-w-lg">
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={playPrev}
            disabled={!currentSong}
            className="text-spotify-subtext hover:text-white disabled:opacity-30 transition"
          >
            <SkipBack size={20} fill="currentColor" />
          </button>

          <PlayButton
            size="sm"
            isPlaying={isPlaying}
            onClick={togglePlayPause}
            className={!currentSong ? "opacity-40 pointer-events-none" : ""}
          />

          <button
            type="button"
            onClick={playNext}
            disabled={!currentSong}
            className="text-spotify-subtext hover:text-white disabled:opacity-30 transition"
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>

        <div className="w-full flex items-center gap-2 text-[11px] text-spotify-subtext tabular-nums">
          <span>{formatDuration(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            disabled={!currentSong}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="flex-1 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-spotify-green"
          />
          <span>
            {formatDuration(duration || currentSong?.duracao_segundos || 0)}
          </span>
        </div>
      </div>

      <div className="hidden md:flex items-center justify-end gap-3 w-1/3">
        <button
          type="button"
          onClick={() => setVolume(volume > 0 ? 0 : 0.8)}
          className="text-spotify-subtext hover:text-white"
        >
          {volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-24 h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-spotify-green"
        />
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          disabled={!currentSong}
          title="Abrir em tela cheia"
          className="text-spotify-subtext hover:text-white disabled:opacity-30 transition"
        >
          <Maximize2 size={18} />
        </button>
      </div>
    </footer>
  );
}
