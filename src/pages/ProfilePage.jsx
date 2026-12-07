import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, MoreHorizontal, Pencil, X, Play } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import { usePlayer } from "../contexts/PlayerContext";
import SongRow from "../components/SongRow";

export default function ProfilePage({ onProfileUpdated }) {
  const { playSong } = usePlayer();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("@fiecfy:user") || "{}");
    } catch {
      return {};
    }
  });

  const [playlists, setPlaylists] = useState([]);
  const [artistas, setArtistas] = useState([]);
  const [musicas, setMusicas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalAberto, setModalAberto] = useState(false);
  const [novoNome, setNovoNome] = useState(user.nome || user.name || "");
  const [arquivoFoto, setArquivoFoto] = useState(null);
  const [previewFoto, setPreviewFoto] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const displayName = user.nome || user.name || "Ouvinte";
  const avatarSrc =
    previewFoto ||
    user.avatar_url ||
    user.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=1DB954&color=000&size=256`;

  useEffect(() => {
    const carregarPerfil = async () => {
      try {
        const [resMe, resPlaylists, resArtistas, resMusicas] =
          await Promise.all([
            api.get("/me").catch(() => null),
            api.get("/playlists"),
            api.get("/artistas"),
            api.get("/musicas"),
          ]);

        if (resMe?.data) {
          const dadosUser = resMe.data.user || resMe.data;
          const mesclado = { ...user, ...dadosUser };
          setUser(mesclado);
          setNovoNome(mesclado.nome || mesclado.name || "");
          localStorage.setItem("@fiecfy:user", JSON.stringify(mesclado));
        }

        const todasPlaylists =
          resPlaylists.data.data || resPlaylists.data || [];
        setPlaylists(todasPlaylists);
        setArtistas(
          (resArtistas.data.data || resArtistas.data || []).slice(0, 5),
        );
        setMusicas((resMusicas.data.data || resMusicas.data || []).slice(0, 5));
      } catch {
        toast.error("Erro ao carregar dados do perfil.");
      } finally {
        setLoading(false);
      }
    };

    carregarPerfil();
  }, []);

  const abrirModalEdicao = () => {
    setNovoNome(user.nome || user.name || "");
    setArquivoFoto(null);
    setPreviewFoto(null);
    setModalAberto(true);
  };

  const handleSelecionarArquivo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setArquivoFoto(file);
    setPreviewFoto(URL.createObjectURL(file));
  };

  const handleSalvarPerfil = async (e) => {
    e.preventDefault();
    setSalvando(true);

    const formData = new FormData();
    if (novoNome.trim()) formData.append("name", novoNome.trim());
    if (arquivoFoto) formData.append("avatar", arquivoFoto);

    try {
      const res = await api.post("/perfil/foto", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const atualizado = {
        ...user,
        ...res.data.user,
        nome: res.data.user?.name || novoNome.trim(),
      };

      localStorage.setItem("@fiecfy:user", JSON.stringify(atualizado));
      setUser(atualizado);
      setPreviewFoto(null);
      setArquivoFoto(null);
      setModalAberto(false);
      toast.success("Detalhes do perfil salvos!");

      if (onProfileUpdated) onProfileUpdated(atualizado);
    } catch {
      toast.error("Não foi possível salvar os detalhes do perfil.");
    } finally {
      setSalvando(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-spotify-subtext">Carregando perfil...</div>;
  }

  return (
    <div className="text-white pb-12">
      <div className="bg-gradient-to-b from-zinc-700/70 via-zinc-900/80 to-spotify-black px-6 pt-10 pb-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center sm:items-end gap-6">
          <button
            type="button"
            onClick={abrirModalEdicao}
            className="relative w-44 h-44 md:w-52 md:h-52 rounded-full overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.6)] bg-zinc-800 group shrink-0 focus:outline-none"
          >
            <img
              src={avatarSrc}
              alt={displayName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition">
              <Camera size={32} className="text-white" />
              <span className="text-sm font-bold text-white">
                Escolher foto
              </span>
            </div>
          </button>

          <div className="text-center sm:text-left min-w-0 flex-1">
            <span className="text-xs font-bold uppercase tracking-wider text-white/90">
              Perfil
            </span>
            <h1
              onClick={abrirModalEdicao}
              title="Clique para editar seu nome"
              className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tight mt-1 mb-3 truncate cursor-pointer hover:opacity-90"
            >
              {displayName}
            </h1>
            <p className="text-sm text-spotify-subtext flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              <span className="text-white font-medium">
                {playlists.length}{" "}
                {playlists.length === 1
                  ? "playlist pública"
                  : "playlists públicas"}
              </span>
              <span>•</span>
              <span>{artistas.length} artistas no acervo</span>
              {user.email && (
                <>
                  <span>•</span>
                  <span className="text-xs">{user.email}</span>
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Barra de Ações do Perfil */}
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
        <button
          type="button"
          onClick={abrirModalEdicao}
          className="px-4 py-1.5 rounded-full border border-white/30 hover:border-white hover:scale-105 text-xs font-bold text-white flex items-center gap-2 transition"
        >
          <Pencil size={14} />
          <span>Editar perfil</span>
        </button>

        <button
          type="button"
          onClick={abrirModalEdicao}
          title="Mais opções"
          className="p-2 text-spotify-subtext hover:text-white transition"
        >
          <MoreHorizontal size={24} />
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-6 space-y-10 mt-2">
        {/* Seção 1: Playlists Públicas */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl font-bold">
              Playlists públicas
            </h2>
          </div>

          {playlists.length === 0 ? (
            <p className="text-sm text-spotify-subtext">
              Você ainda não possui playlists criadas.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {playlists.map((playlist) => (
                <Link
                  key={playlist.id}
                  to={`/playlist/${playlist.id}`}
                  className="bg-spotify-dark/80 hover:bg-spotify-hover p-4 rounded-xl transition group"
                >
                  <div className="relative mb-3">
                    <img
                      src={
                        playlist.capa_url ||
                        playlist.capa_path ||
                        "https://picsum.photos/seed/playlist/300/300"
                      }
                      alt={playlist.nome}
                      className="w-full aspect-square rounded-lg object-cover shadow-lg bg-zinc-800"
                    />
                    <div className="absolute bottom-2 right-2 w-11 h-11 rounded-full bg-spotify-green text-black flex items-center justify-center shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition">
                      <Play size={20} fill="currentColor" className="ml-0.5" />
                    </div>
                  </div>
                  <p className="font-bold text-sm text-white truncate">
                    {playlist.nome}
                  </p>
                  <p className="text-xs text-spotify-subtext mt-1 truncate">
                    De {playlist.criador?.nome || displayName}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </section>

        {artistas.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl md:text-2xl font-bold">
                Artistas mais ouvidos neste mês
              </h2>
              <p className="text-xs text-spotify-subtext">
                Visível apenas para você
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {artistas.map((artista) => (
                <div
                  key={artista.id}
                  className="bg-spotify-dark/80 hover:bg-spotify-hover p-4 rounded-xl transition text-center"
                >
                  <img
                    src={
                      artista.foto_url ||
                      artista.foto_path ||
                      "https://picsum.photos/seed/artist/200/200"
                    }
                    alt={artista.nome}
                    className="w-32 h-32 mx-auto rounded-full object-cover shadow-lg mb-3 bg-zinc-800"
                  />
                  <p className="font-bold text-sm text-white truncate">
                    {artista.nome}
                  </p>
                  <p className="text-xs text-spotify-subtext mt-0.5">Artista</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {musicas.length > 0 && (
          <section>
            <div className="mb-4">
              <h2 className="text-xl md:text-2xl font-bold">
                Músicas mais ouvidas neste mês
              </h2>
              <p className="text-xs text-spotify-subtext">
                Visível apenas para você
              </p>
            </div>

            <div className="space-y-1">
              {musicas.map((song, index) => (
                <SongRow
                  key={song.id}
                  song={song}
                  index={index}
                  songList={musicas}
                  onPlay={() => playSong(song, musicas)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-spotify-card w-full max-w-md rounded-xl p-6 shadow-2xl border border-white/10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">
                Detalhes do perfil
              </h2>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="text-spotify-subtext hover:text-white p-1 rounded-full transition"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvarPerfil} className="space-y-5">
              <div className="flex flex-col sm:flex-row items-center gap-5">
                <label className="relative w-36 h-36 rounded-full overflow-hidden bg-zinc-800 shadow-xl cursor-pointer group shrink-0">
                  <img
                    src={avatarSrc}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition text-xs font-bold text-white">
                    <Camera size={24} />
                    <span>Escolher foto</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelecionarArquivo}
                    className="hidden"
                  />
                </label>

                <div className="w-full space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-spotify-subtext mb-1">
                      Nome de exibição
                    </label>
                    <input
                      type="text"
                      required
                      value={novoNome}
                      onChange={(e) => setNovoNome(e.target.value)}
                      placeholder="Seu nome"
                      className="w-full bg-zinc-800 border border-white/15 rounded-md px-3 py-2 text-sm text-white focus:outline-none focus:border-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={salvando}
                  className="bg-white hover:scale-105 text-black font-bold px-7 py-2.5 rounded-full text-sm transition disabled:opacity-50"
                >
                  {salvando ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
