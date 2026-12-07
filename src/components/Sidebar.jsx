import { NavLink } from "react-router-dom";
import { Home, Library, PlusCircle, PlusSquare } from "lucide-react";

export default function Sidebar({ playlists = [], onOpenCreatePlaylist }) {
  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg font-semibold text-sm transition ${
      isActive
        ? "bg-spotify-card text-white"
        : "text-spotify-subtext hover:text-white"
    }`;

  return (
    <aside className="hidden md:flex md:w-64 lg:w-72 flex-col gap-2 p-2 bg-black select-none">
      <div className="bg-spotify-black rounded-xl p-4 flex flex-col gap-2">
        <div className="flex items-center gap-2.5 px-2 mb-3">
          <svg
            viewBox="0 0 24 24"
            className="w-8 h-8 text-spotify-green fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span className="text-xl font-extrabold tracking-tight">THEUfy</span>
        </div>

        <NavLink to="/" className={navClass}>
          <Home size={20} />
          <span>Início</span>
        </NavLink>

        <NavLink to="/criar" className={navClass}>
          <PlusSquare size={20} />
          <span>Cadastrar Artista / Álbum</span>
        </NavLink>
      </div>

      <div className="bg-spotify-black rounded-xl p-4 flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between mb-4 px-1">
          <div className="flex items-center gap-2 text-spotify-subtext font-semibold text-sm">
            <Library size={20} />
            <span>Sua Biblioteca</span>
          </div>
          <button
            type="button"
            onClick={onOpenCreatePlaylist}
            title="Criar nova playlist"
            className="text-spotify-subtext hover:text-white hover:bg-spotify-card p-1.5 rounded-full transition"
          >
            <PlusCircle size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {playlists.length === 0 ? (
            <p className="text-xs text-spotify-subtext px-2 py-4">
              Nenhuma playlist encontrada. Crie a sua primeira!
            </p>
          ) : (
            playlists.map((playlist) => (
              <NavLink
                key={playlist.id}
                to={`/playlist/${playlist.id}`}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-2 rounded-lg transition ${
                    isActive ? "bg-spotify-card" : "hover:bg-spotify-dark"
                  }`
                }
              >
                <img
                  src={
                    playlist.capa_url ||
                    "https://picsum.photos/seed/playlist/100/100"
                  }
                  alt={playlist.nome}
                  className="w-11 h-11 rounded object-cover bg-zinc-800 shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">
                    {playlist.nome}
                  </p>
                  <p className="text-xs text-spotify-subtext truncate">
                    Playlist • {playlist.criador?.nome || "THEUfy"}
                  </p>
                </div>
              </NavLink>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
