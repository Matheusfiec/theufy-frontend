import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2, Play, Camera, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import SongRow from "../components/SongRow";
import { usePlayer } from "../contexts/PlayerContext";
import { PlaylistDetailsSkeleton } from "../components/SkeletonLoaders";

export default function PlaylistDetailsPage({ onDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong } = usePlayer();

  const [playlist, setPlaylist] = useState(null);
  const [recomendacoes, setRecomendacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("@fiecfy:user") || "{}");
    } catch {
      return {};
    }
  })();

  const carregarRecomendacoes = async (playlistData) => {
    setLoadingRecs(true);
    try {
      const musicasAtuais = playlistData?.musicas || playlistData?.songs || [];
      const primeiroArtista =
        musicasAtuais[0]?.album?.artista?.nome ||
        musicasAtuais[0]?.artista?.nome;

      const termo = primeiroArtista || "top brasil";
      const resDeezer = await api.get("/deezer/buscar", {
        params: { q: termo },
      });

      const lista = resDeezer.data?.data || [];
      const embaralhadas = [...lista].sort(() => Math.random() - 0.5);
      setRecomendacoes(embaralhadas.slice(0, 6));
    } catch {
      try {
        const resLocal = await api.get("/musicas");
        setRecomendacoes(
          (resLocal.data?.data || resLocal.data || []).slice(0, 6),
        );
      } catch {
        setRecomendacoes([]);
      }
    } finally {
      setLoadingRecs(false);
    }
  };

  const carregarDados = async () => {
    try {
      const resPlaylist = await api.get(`/playlists/${id}`);
      const dadosPl = resPlaylist.data.data || resPlaylist.data;
      setPlaylist(dadosPl);
      await carregarRecomendacoes(dadosPl);
    } catch {
      toast.error("Erro ao carregar os detalhes da playlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    carregarDados();
  }, [id]);

  const handleAlterarCapa = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("_method", "PUT");
    formData.append("capa", file);

    try {
      await api.post(`/playlists/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Capa da playlist atualizada!");
      carregarDados();
      if (onDeleted) onDeleted();
    } catch {
      toast.error("Erro ao enviar imagem da capa.");
    }
  };

  const handleAdicionarRecomendacao = async (song) => {
    try {
      let songId = song.id;

      if (!songId) {
        const resImport = await api.post("/deezer/importar", song);
        songId = resImport.data?.data?.id;
      }

      await api.post(`/playlists/${id}/musicas`, { song_id: songId });
      toast.success(`"${song.nome}" adicionada à playlist!`);
      setRecomendacoes((prev) =>
        prev.filter((item) =>
          item.id ? item.id !== song.id : item.deezer_id !== song.deezer_id,
        ),
      );
      carregarDados();
    } catch (err) {
      toast.error(
        err.response?.data?.mensagem ||
          err.response?.data?.message ||
          "Erro ao adicionar música.",
      );
    }
  };

  const handleRemoverMusica = async (songId) => {
    try {
      await api.delete(`/playlists/${id}/musicas/${songId}`);
      toast.success("Música removida da playlist.");
      carregarDados();
    } catch {
      toast.error("Erro ao remover música.");
    }
  };

  const handleExcluirPlaylist = async () => {
    if (!window.confirm("Tem certeza que deseja excluir esta playlist?"))
      return;
    try {
      await api.delete(`/playlists/${id}`);
      toast.success("Playlist excluída.");
      if (onDeleted) onDeleted();
      navigate("/");
    } catch {
      toast.error("Erro ao excluir playlist.");
    }
  };

  if (loading) {
    return <PlaylistDetailsSkeleton />;
  }

  if (!playlist) {
    return <div className="p-6 text-white">Playlist não encontrada.</div>;
  }

  const donoId = playlist.user_id ?? playlist.criador?.id ?? playlist.user?.id;
  const isDono = Boolean(
    currentUser?.id && donoId && Number(currentUser.id) === Number(donoId),
  );

  const musicasNaPlaylist = playlist.musicas || playlist.songs || [];
  const nomesNaPlaylist = new Set(
    musicasNaPlaylist.map((m) => m.nome?.toLowerCase()),
  );

  const sugestoesFiltradas = recomendacoes.filter(
    (m) => !nomesNaPlaylist.has(m.nome?.toLowerCase()),
  );

  const capaSrc =
    playlist.capa_url ||
    playlist.capa_path ||
    "https://picsum.photos/seed/playlist/300/300";

  return (
    <div className="p-6 text-white max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6">
          {isDono ? (
            <label
              title="Clique para alterar a capa da playlist"
              className="relative w-44 h-44 rounded-lg overflow-hidden shadow-2xl bg-zinc-800 cursor-pointer group shrink-0"
            >
              <img
                src={capaSrc}
                alt={playlist.nome}
                className="w-full h-full object-cover group-hover:opacity-50 transition"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 opacity-0 group-hover:opacity-100 bg-black/50 transition text-xs font-bold text-white">
                <Camera size={24} />
                <span>Escolher foto</span>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleAlterarCapa}
                className="hidden"
              />
            </label>
          ) : (
            <div className="w-44 h-44 rounded-lg overflow-hidden shadow-2xl bg-zinc-800 shrink-0">
              <img
                src={capaSrc}
                alt={playlist.nome}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-spotify-subtext">
              Playlist
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold mt-1 mb-2">
              {playlist.nome}
            </h1>
            {playlist.descricao && (
              <p className="text-sm text-spotify-subtext mb-2">
                {playlist.descricao}
              </p>
            )}
            <p className="text-xs text-spotify-subtext">
              {playlist.criador?.nome || "THEUfy"} • {musicasNaPlaylist.length}{" "}
              músicas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {musicasNaPlaylist.length > 0 && (
            <button
              type="button"
              onClick={() => playSong(musicasNaPlaylist[0], musicasNaPlaylist)}
              className="w-12 h-12 rounded-full bg-spotify-green hover:bg-spotify-greenHover hover:scale-105 text-black flex items-center justify-center shadow-lg transition"
              title="Tocar playlist"
            >
              <Play size={22} fill="currentColor" className="ml-0.5" />
            </button>
          )}
          {isDono && (
            <button
              type="button"
              onClick={handleExcluirPlaylist}
              className="px-4 py-2 rounded-full border border-white/20 hover:border-red-400 hover:text-red-400 text-xs font-semibold text-spotify-subtext transition"
            >
              Excluir Playlist
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1">
        {musicasNaPlaylist.length === 0 ? (
          <p className="text-sm text-spotify-subtext py-4">
            {isDono
              ? "Esta playlist ainda está vazia. Adicione músicas pelas recomendações abaixo ou na barra de busca!"
              : "Esta playlist ainda está vazia."}
          </p>
        ) : (
          musicasNaPlaylist.map((song, index) => (
            <div key={song.id} className="flex items-center gap-2">
              <div className="flex-1">
                <SongRow
                  song={song}
                  index={index}
                  songList={musicasNaPlaylist}
                />
              </div>
              {isDono && (
                <button
                  type="button"
                  onClick={() => handleRemoverMusica(song.id)}
                  title="Remover da playlist"
                  className="p-2 text-spotify-subtext hover:text-red-400 transition"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {isDono && (
        <div className="border-t border-white/10 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold">Recomendações</h2>
              <p className="text-xs text-spotify-subtext">
                Com base no que há nesta playlist
              </p>
            </div>

            <button
              type="button"
              onClick={() => carregarRecomendacoes(playlist)}
              disabled={loadingRecs}
              className="text-xs font-bold text-spotify-subtext hover:text-white flex items-center gap-1.5 transition"
            >
              <RefreshCw
                size={14}
                className={loadingRecs ? "animate-spin" : ""}
              />
              <span>Atualizar</span>
            </button>
          </div>

          <div className="space-y-2">
            {loadingRecs ? (
              <p className="text-xs text-spotify-subtext">
                Buscando recomendações...
              </p>
            ) : sugestoesFiltradas.length === 0 ? (
              <p className="text-xs text-spotify-subtext">
                Nenhuma recomendação disponível no momento.
              </p>
            ) : (
              sugestoesFiltradas.map((song, idx) => (
                <div
                  key={song.deezer_id || song.id || idx}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-spotify-dark/60 hover:bg-spotify-hover transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        song.album?.capa_url ||
                        "https://picsum.photos/seed/song/100/100"
                      }
                      alt={song.nome}
                      className="w-10 h-10 rounded object-cover bg-zinc-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {song.nome}
                      </p>
                      <p className="text-xs text-spotify-subtext truncate">
                        {song.artista?.nome ||
                          song.album?.artista?.nome ||
                          "Artista"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdicionarRecomendacao(song)}
                    className="px-4 py-1.5 rounded-full border border-white/30 hover:border-white hover:scale-105 text-xs font-bold text-white flex items-center gap-1 transition shrink-0"
                  >
                    <Plus size={14} />
                    <span>Adicionar</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
