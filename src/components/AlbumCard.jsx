import { Link } from 'react-router-dom';
import PlayButton from './PlayButton';
import { usePlayer } from '../contexts/PlayerContext';

export default function AlbumCard({ album }) {
  const { currentSong, isPlaying, playSong } = usePlayer();
  const firstSong = album.musicas?.[0];
  const isCurrentAlbumPlaying = isPlaying && album.musicas?.some((s) => s.id === currentSong?.id);

  const handleQuickPlay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (firstSong) {
      playSong({ ...firstSong, album }, album.musicas);
    }
  };

  return (
    <Link
      to={`/album/${album.id}`}
      className="group bg-spotify-dark hover:bg-spotify-hover p-4 rounded-xl transition duration-200 flex flex-col relative"
    >
      <div className="relative mb-4">
        <img
          src={album.capa_url || 'https://picsum.photos/seed/album/400/400'}
          alt={album.titulo}
          className="w-full aspect-square object-cover rounded-lg shadow-lg bg-zinc-800"
        />
        {firstSong && (
          <div className="absolute bottom-2 right-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
            <PlayButton isPlaying={isCurrentAlbumPlaying} onClick={handleQuickPlay} />
          </div>
        )}
      </div>

      <h3 className="font-bold text-white text-sm truncate mb-1">{album.titulo}</h3>
      <p className="text-xs text-spotify-subtext truncate">
        {album.ano_lancamento ? `${album.ano_lancamento} • ` : ''}
        {album.artista?.nome || 'Artista FIECfy'}
      </p>
    </Link>
  );
}
