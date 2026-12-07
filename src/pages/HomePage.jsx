import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import AlbumCard from "../components/AlbumCard";
import SongRow from "../components/SongRow";
import {
  AlbumGridSkeleton,
  SongListSkeleton,
} from "../components/SkeletonLoaders";

export default function HomePage({ playlists = [], onAddSongToPlaylist }) {
  const [albums, setAlbums] = useState([]);
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchCatalog() {
      setLoading(true);
      setError(false);
      try {
        const [albumsRes, songsRes] = await Promise.all([
          api.get("/albuns"),
          api.get("/musicas"),
        ]);

        if (!active) return;
        setAlbums(albumsRes.data.data || []);
        setSongs(songsRes.data.data || []);
      } catch {
        if (!active) return;
        setError(true);
        toast.error(
          "Erro ao carregar catálogo. Verifique se a API Laravel está rodando.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchCatalog();
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
        <AlertCircle size={44} className="text-red-400 mb-3" />
        <h2 className="text-lg font-bold">
          Não foi possível conectar ao servidor
        </h2>
        <p className="text-sm text-spotify-subtext max-w-md mt-1">
          Verifique se está online e corretamente.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-8">
      <section>
        <h1 className="text-2xl md:text-3xl font-extrabold mb-4">
          Bem-vindo ao THEUfy
        </h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {playlists.slice(0, 4).map((pl) => (
            <Link
              key={pl.id}
              to={`/playlist/${pl.id}`}
              className="flex items-center gap-3 bg-white/5 hover:bg-white/15 rounded-lg overflow-hidden transition group"
            >
              <img
                src={pl.capa_url || "https://picsum.photos/seed/pl/100/100"}
                alt={pl.nome}
                className="w-14 h-14 object-cover shrink-0"
              />
              <span className="font-bold text-sm truncate pr-3">{pl.nome}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Álbuns em destaque</h2>
        </div>

        {loading ? (
          <AlbumGridSkeleton count={5} />
        ) : albums.length === 0 ? (
          <p className="text-sm text-spotify-subtext">
            Nenhum álbum cadastrado ainda.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold mb-4">Feitas para você</h2>
        {loading ? (
          <SongListSkeleton count={5} />
        ) : songs.length === 0 ? (
          <p className="text-sm text-spotify-subtext">
            Nenhuma música encontrada.
          </p>
        ) : (
          <div className="bg-spotify-dark/50 rounded-xl p-2">
            {songs.map((song, idx) => (
              <SongRow
                key={song.id}
                song={song}
                index={idx}
                songList={songs}
                onAddToPlaylist={onAddSongToPlaylist}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
