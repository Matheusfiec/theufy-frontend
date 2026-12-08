import { useEffect } from "react";
import { ChevronDown, Play, Pause, SkipBack, SkipForward } from "lucide-react";
import { usePlayer } from "../contexts/PlayerContext";
import fundoFullscreen from "../assets/telafundo-fullscreen.jfif";

const FALLBACK_COVER = "https://picsum.photos/seed/theufy-cover/600/600";

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

export default function FullscreenPlayer() {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    isFullscreen,
    setIsFullscreen,
    togglePlayPause,
    playNext,
    playPrev,
    seekTo,
  } = usePlayer();

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, setIsFullscreen]);

  if (!isFullscreen || !currentSong) return null;

  const artistaNome =
    currentSong.album?.artista?.nome ||
    currentSong.artista?.nome ||
    "Artista desconhecido";

  const capaSrc =
    currentSong.album?.capa_url || currentSong.capa_url || FALLBACK_COVER;

  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex flex-col justify-between p-6 md:p-10 overflow-hidden">
      <img
        src={fundoFullscreen}
        alt=""
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 h-full w-full object-cover z-0 transition-transform duration-1000 ease-in-out ${
          isPlaying ? "scale-110 opacity-85" : "scale-100 opacity-65"
        }`}
      />
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/75 z-0" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-xs uppercase tracking-widest text-spotify-subtext">
          Reproduzindo agora • THEUfy
        </span>
        <button
          type="button"
          onClick={() => setIsFullscreen(false)}
          title="Minimizar tela cheia"
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
        >
          <ChevronDown size={24} />
        </button>
      </div>

      <div className="relative z-10 max-w-xl w-full mx-auto flex flex-col items-center text-center gap-6 my-auto">
        <img
          src={capaSrc}
          alt={currentSong.nome}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_COVER;
          }}
          className="w-64 h-64 sm:w-80 sm:h-80 rounded-2xl object-cover shadow-2xl bg-zinc-800"
        />

        <div className="w-full">
          <h2 className="text-2xl sm:text-3xl font-extrabold truncate">
            {currentSong.nome}
          </h2>
          <p className="text-sm sm:text-base text-spotify-subtext truncate mt-1">
            {artistaNome}
          </p>
        </div>

        <div className="w-full space-y-1.5">
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={Math.min(currentTime, duration || 0)}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="w-full accent-spotify-green cursor-pointer"
          />
          <div className="flex justify-between text-xs text-spotify-subtext">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-8">
          <button
            type="button"
            onClick={playPrev}
            title="Anterior"
            className="text-spotify-subtext hover:text-white transition"
          >
            <SkipBack size={30} />
          </button>

          <button
            type="button"
            onClick={togglePlayPause}
            title={isPlaying ? "Pausar" : "Tocar"}
            className="w-16 h-16 rounded-full bg-spotify-green hover:bg-spotify-greenHover text-black flex items-center justify-center shadow-lg transition"
          >
            {isPlaying ? <Pause size={30} /> : <Play size={30} />}
          </button>

          <button
            type="button"
            onClick={playNext}
            title="Próxima"
            className="text-spotify-subtext hover:text-white transition"
          >
            <SkipForward size={30} />
          </button>
        </div>
      </div>

      <div className="relative z-10 h-4" />
    </div>
  );
}
