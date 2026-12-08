import { createContext, useContext, useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import api from "../services/api";

const PlayerContext = createContext({});

const STORAGE_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/api\/?$/, "");

function getSongUniqueId(song) {
  if (!song) return null;
  if (song.id != null) return `id:${song.id}`;
  if (song.audio_url) return `url:${song.audio_url}`;
  if (song.arquivo_mp3) return `mp3:${song.arquivo_mp3}`;
  return null;
}

export function PlayerProvider({ children }) {
  const [currentSong, setCurrentSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const audioRef = useRef(null);
  const queueRef = useRef([]);
  const currentSongRef = useRef(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  useEffect(() => {
    if (!audioRef.current) return;
    audioRef.current.volume = volume;
  }, [volume]);

  const playSong = async (
    song,
    songList = [],
    { forceRestart = false } = {},
  ) => {
    const rawUrl = song?.audio_url || song?.arquivo_mp3 || "";

    if (!rawUrl) {
      toast.error("Esta música não possui áudio disponível.");
      return;
    }

    const activeQueue =
      Array.isArray(songList) && songList.length > 0
        ? songList
        : queueRef.current;

    if (Array.isArray(songList) && songList.length > 0) {
      setQueue(songList);
      queueRef.current = songList;
    }

    const activeSong = currentSongRef.current;
    const sameSong =
      activeSong &&
      (activeSong.id != null && song.id != null
        ? activeSong.id === song.id
        : activeSong === song);

    if (sameSong && !forceRestart) {
      togglePlayPause();
      return;
    }

    setCurrentSong(song);
    currentSongRef.current = song;
    setCurrentTime(0);
    setDuration(0);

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
          toast.error("Não foi possível reproduzir a próxima música.");
        });
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current || !currentSongRef.current) return;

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

  const stepQueue = (delta) => {
    const list = queueRef.current;
    const activeSong = currentSongRef.current;

    if (!activeSong || list.length <= 1) return;

    const activeKey = getSongUniqueId(activeSong);
    let idx = list.findIndex((item) => item === activeSong);

    if (idx === -1 && activeKey) {
      idx = list.findIndex((item) => getSongUniqueId(item) === activeKey);
    }

    const safeIdx = idx === -1 ? 0 : idx;
    const nextIdx = (safeIdx + delta + list.length) % list.length;
    const nextSong = list[nextIdx];

    if (!nextSong) return;

    const isSameReference = nextSong === activeSong;
    playSong(nextSong, list, { forceRestart: isSameReference });
  };

  const playNext = () => stepQueue(1);

  const playPrev = () => stepQueue(-1);

  const seekTo = (time) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  };

  return (
    <PlayerContext.Provider
      value={{
        currentSong,
        queue,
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
