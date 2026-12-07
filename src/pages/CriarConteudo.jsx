import { useEffect, useState } from "react";
import { toast } from "sonner";
import api from "../services/api";

export default function CriarConteudo() {
  const [artistas, setArtistas] = useState([]);

  const [nomeArtista, setNomeArtista] = useState("");
  const [generoArtista, setGeneroArtista] = useState("");
  const [fotoArtista, setFotoArtista] = useState("");
  const [artistId, setArtistId] = useState("");
  const [tituloAlbum, setTituloAlbum] = useState("");
  const [anoAlbum, setAnoAlbum] = useState(new Date().getFullYear());
  const [capaAlbum, setCapaAlbum] = useState("");

  const carregarArtistas = async () => {
    try {
      const res = await api.get("/artistas");
      const lista = res.data.data || res.data || [];
      setArtistas(lista);
      if (lista.length > 0 && !artistId) {
        setArtistId(lista[0].id);
      }
    } catch {}
  };

  useEffect(() => {
    carregarArtistas();
  }, []);

  const cadastrarArtista = async (e) => {
    e.preventDefault();
    try {
      await api.post("/artistas", {
        nome: nomeArtista,
        genero: generoArtista,
        foto_path: fotoArtista || null,
      });
      toast.success("Artista cadastrado com sucesso!");
      setNomeArtista("");
      setGeneroArtista("");
      setFotoArtista("");
      carregarArtistas();
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao cadastrar artista.");
    }
  };

  const cadastrarAlbum = async (e) => {
    e.preventDefault();
    try {
      await api.post("/albuns", {
        artist_id: artistId,
        titulo: tituloAlbum,
        ano_lancamento: Number(anoAlbum),
        capa_path: capaAlbum || null,
      });
      toast.success("Álbum cadastrado com sucesso!");
      setTituloAlbum("");
      setCapaAlbum("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro ao cadastrar álbum.");
    }
  };

  return (
    <div className="p-6 text-white max-w-4xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Cadastrar Artista & Álbum</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={cadastrarArtista}
          className="bg-spotify-dark p-5 rounded-xl border border-white/10 space-y-4"
        >
          <h2 className="text-lg font-bold text-spotify-green">Novo Artista</h2>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              Nome do Artista *
            </label>
            <input
              type="text"
              required
              value={nomeArtista}
              onChange={(e) => setNomeArtista(e.target.value)}
              placeholder="Ex: Matuê"
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              Gênero Musical
            </label>
            <input
              type="text"
              value={generoArtista}
              onChange={(e) => setGeneroArtista(e.target.value)}
              placeholder="Ex: Trap / Hip-Hop"
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              URL da Foto (opcional)
            </label>
            <input
              type="url"
              value={fotoArtista}
              onChange={(e) => setFotoArtista(e.target.value)}
              placeholder="https://..."
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-spotify-green hover:bg-spotify-greenHover text-black font-bold rounded-full text-sm transition"
          >
            Salvar Artista
          </button>
        </form>

        <form
          onSubmit={cadastrarAlbum}
          className="bg-spotify-dark p-5 rounded-xl border border-white/10 space-y-4"
        >
          <h2 className="text-lg font-bold text-spotify-green">Novo Álbum</h2>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              Artista *
            </label>
            <select
              required
              value={artistId}
              onChange={(e) => setArtistId(e.target.value)}
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            >
              <option value="">Selecione um artista...</option>
              {artistas.map((art) => (
                <option key={art.id} value={art.id}>
                  {art.nome}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              Título do Álbum *
            </label>
            <input
              type="text"
              required
              value={tituloAlbum}
              onChange={(e) => setTituloAlbum(e.target.value)}
              placeholder="Ex: Máquina do Tempo"
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              Ano de Lançamento
            </label>
            <input
              type="number"
              value={anoAlbum}
              onChange={(e) => setAnoAlbum(e.target.value)}
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs text-spotify-subtext mb-1">
              URL da Capa (opcional)
            </label>
            <input
              type="url"
              value={capaAlbum}
              onChange={(e) => setCapaAlbum(e.target.value)}
              placeholder="https://..."
              className="w-full p-2.5 rounded bg-zinc-800 border border-zinc-700 text-sm"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-spotify-green hover:bg-spotify-greenHover text-black font-bold rounded-full text-sm transition"
          >
            Salvar Álbum
          </button>
        </form>
      </div>
    </div>
  );
}
