import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../services/api';
import { usePlayer } from '../contexts/PlayerContext';
import PlayButton from '../components/PlayButton';
import SongRow from '../components/SongRow';
import { formatDateBR } from '../utils/formatters';

export default function AlbumDetailsPage({ onAddSongToPlaylist }) {
  const { id } = useParams();
  const [album, setAlbum] = useState(null);
  const [loading, setLoading] = useState(true);
  const { currentSong, isPlaying, playSong } = usePlayer();

  useEffect(() => {
    let active = true;
    async function loadAlbum() {
      setLoading(true);
      try {
        const res = await api.get(`/albuns/${id}`);
        if (active) setAlbum(res.data.data);
      } catch {
        if (active) toast.error('Álbum não encontrado.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAlbum();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="p-6 space-y-6 animate-pulse">
        <div className="flex items-end gap-6">
          <div className="w-48 h-48 bg-zinc-800 rounded-xl" />
          <div className="space-y-3 flex-1">
            <div className="h-4 bg-zinc-800 w-24 rounded" />
            <div className="h-10 bg-zinc-800 w-2/3 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!album) {
    return <div className="p-6 text-spotify-subtext">Álbum não encontrado.</div>;
  }

  const enrichedSongs = (album.musicas || []).map((s) => ({ ...s, album }));
  const isAlbumPlaying = isPlaying && enrichedSongs.some((s) => s.id === currentSong?.id);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 bg-gradient-to-b from-zinc-800/60 to-transparent p-6 rounded-2xl">
        <img
          src={album.capa_url || 'https://picsum.photos/seed/album/400/400'}
          alt={album.titulo}
          className="w-44 h-44 md:w-52 md:h-52 rounded-xl object-cover shadow-2xl"
        />
        <div className="text-center sm:text-left">
          <span className="text-xs uppercase font-bold tracking-wider text-spotify-subtext">
            Álbum
          </span>
          <h1 className="text-3xl md:text-5xl font-black mt-1 mb-3">{album.titulo}</h1>
          <p className="text-sm text-spotify-subtext">
            <strong className="text-white">{album.artista?.nome}</strong> •{' '}
            {album.ano_lancamento} • Adicionado em {formatDateBR(album.criado_em)}
          </p>
        </div>
      </div>

      {enrichedSongs.length > 0 && (
        <div className="px-2">
          <PlayButton
            size="lg"
            isPlaying={isAlbumPlaying}
            onClick={() => playSong(enrichedSongs[0], enrichedSongs)}
          />
        </div>
      )}

      <div className="bg-spotify-dark/50 rounded-xl p-2">
        {enrichedSongs.map((song, idx) => (
          <SongRow
            key={song.id}
            song={song}
            index={idx}
            songList={enrichedSongs}
            onAddToPlaylist={onAddSongToPlaylist}
          />
        ))}
      </div>
    </div>
  );
}
