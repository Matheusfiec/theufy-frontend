import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Play, Plus } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import { usePlayer } from "../contexts/PlayerContext";
import { SongListSkeleton } from "../components/SkeletonLoaders";

export default function SearchPage({ searchQuery = "", onAddSongToPlaylist }) {
  const [searchParams] = useSearchParams();
  const { playSong } = usePlayer();

  const [musicas, setMusicas] = useState([]);
  const [loading, setLoading] = useState(true);

  const termoAtivo = (searchQuery || searchParams.get("q") || "").trim();

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get("/deezer/buscar", {
          params: { q: termoAtivo || "top brasil" },
        });
        setMusicas(res.data.data || []);
      } catch {
        toast.error("Não foi possível buscar músicas na Deezer.");
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [termoAtivo]);

  const formatarDuracao = (segundos) => {
    if (!segundos) return "0:30";
    const min = Math.floor(segundos / 60);
    const sec = String(segundos % 60).padStart(2, "0");
    return `${min}:${sec}`;
  };

  const normalizarParaPlayer = (item, index) => ({
    ...item,
    id: item.id || `deezer-${item.deezer_id || index}`,
    arquivo_mp3: item.audio_url,
    album: {
      ...item.album,
      titulo: item.album?.nome,
      artista: item.artista,
    },
  });

  const listaNormalizada = musicas.map((item, idx) =>
    normalizarParaPlayer(item, idx),
  );

  const handleAdicionar = (song) => {
    if (!onAddSongToPlaylist) return;

    const songParaImportar = String(song.id).startsWith("deezer-")
      ? { ...song, id: undefined }
      : song;
    onAddSongToPlaylist(songParaImportar);
  };

  return (
    <div className="p-6 text-white max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          {termoAtivo ? `Resultados para "${termoAtivo}"` : "Explorar músicas"}
        </h1>
        <p className="text-xs text-spotify-subtext mt-1">
          Catálogo direto da Deezer • Clique para ouvir ou adicione às suas
          playlists
        </p>
      </div>

      {loading ? (
        <SongListSkeleton count={8} />
      ) : listaNormalizada.length === 0 ? (
        <div className="text-sm text-spotify-subtext py-8">
          Nenhuma música encontrada para "{termoAtivo}". Tente outro artista ou
          faixa.
        </div>
      ) : (
        <div className="space-y-2">
          {listaNormalizada.map((song) => (
            <div
              key={song.id}
              className="flex items-center justify-between gap-4 p-2.5 rounded-lg bg-spotify-dark/60 hover:bg-spotify-hover transition group"
            >
              <div
                onClick={() => playSong(song, listaNormalizada)}
                className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
              >
                <div className="relative w-12 h-12 rounded overflow-hidden bg-zinc-800 shrink-0">
                  <img
                    src={
                      song.album?.capa_url ||
                      "https://picsum.photos/seed/music/100/100"
                    }
                    alt={song.nome}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/55 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Play
                      size={18}
                      fill="currentColor"
                      className="text-white ml-0.5"
                    />
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white truncate group-hover:text-spotify-green transition">
                    {song.nome}
                  </p>
                  <p className="text-xs text-spotify-subtext truncate">
                    {song.artista?.nome} • {song.album?.nome}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="text-xs text-spotify-subtext hidden sm:inline">
                  {formatarDuracao(song.duracao)}
                </span>

                {onAddSongToPlaylist && (
                  <button
                    type="button"
                    onClick={() => handleAdicionar(song)}
                    title="Adicionar à playlist"
                    className="px-3.5 py-1.5 rounded-full border border-white/25 hover:border-white hover:scale-105 text-xs font-bold text-white flex items-center gap-1 transition"
                  >
                    <Plus size={14} />
                    <span>Playlist</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
