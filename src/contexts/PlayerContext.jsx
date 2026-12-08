import { createContext, useContext, useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import api from "../services/api";

const PlayerContext = createContext({});

const STORAGE_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/api\/?$/, "");

export function PlayerProvider({ children }) {
  const [currentSong, setCurrentSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const audioRef = useRef(null);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  const playSong = async (song, songList = []) => {
    const rawUrl = song?.audio_url || song?.arquivo_mp3 || "";

    if (!rawUrl) {
      toast.error("Esta faixa não possui arquivo de áudio disponível.");
      return;
    }

    if (songList.length > 0) {
      setQueue(songList);
    }

    if (currentSong?.id === song.id) {
      togglePlayPause();
      return;
    }

    setCurrentSong(song);
    setIsPlaying(true);

    let finalUrl = rawUrl;

    if (rawUrl.includes("dzcdn.net") || rawUrl.includes("deezer")) {
      try {
        const artista = song.album?.artista?.nome || song.artista?.nome || "";
        const query = `${song.nome} ${artista}`.trim();
        const res = await api.get(
          `/deezer/stream?q=${encodeURIComponent(query)}`,
        );
        if (res.data?.url) {
          finalUrl = res.data.url;
        }
      } catch {}
    } else if (!rawUrl.startsWith("http")) {
      finalUrl = `${STORAGE_BASE_URL}/storage/${rawUrl}`;
    }

    if (audioRef.current) {
      audioRef.current.removeAttribute("crossorigin");
      audioRef.current.src = finalUrl;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
          toast.error("Não foi possível reproduzir o áudio.");
        });
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current || !currentSong) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => toast.error("Erro ao retomar reprodução."));
    }
  };

  const playNext = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex((item) => item.id === currentSong.id);
    const nextIdx = (idx + 1) % queue.length;
    playSong(queue[nextIdx], queue);
  };

  const playPrev = () => {
    if (!currentSong || queue.length === 0) return;
    const idx = queue.findIndex((item) => item.id === currentSong.id);
    const prevIdx = (idx - 1 + queue.length) % queue.length;
    playSong(queue[prevIdx], queue);
  };

  const seekTo = (time) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        isPlaying,
        currentTime,
        duration,
        volume,
        setVolume,
        isFullscreen,
        setIsFullscreen,
        playSong,
        togglePlayPause,
        playNext,
        playPrev,
        seekTo,
      }}
    >
      {children}

      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={playNext}
      />
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  return useContext(PlayerContext);
}
