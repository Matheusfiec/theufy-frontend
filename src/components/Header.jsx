import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, Search, Home } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";

export default function Header({ searchQuery = "", setSearchQuery }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const lerUsuarioLocal = () => {
    try {
      return JSON.parse(localStorage.getItem("@fiecfy:user") || "{}");
    } catch {
      return {};
    }
  };

  const [user, setUser] = useState(lerUsuarioLocal);

  useEffect(() => {
    setUser(lerUsuarioLocal());
  }, [location.pathname]);

  const displayName = user.nome || user.name || "Ouvinte";
  const avatarSrc =
    user.avatar_url ||
    user.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=1DB954&color=000`;

  const valorBusca = setSearchQuery ? searchQuery : localQuery;

  const handleSearchChange = (e) => {
    const valor = e.target.value;
    if (setSearchQuery) {
      setSearchQuery(valor);
    } else {
      setLocalQuery(valor);
    }

    if (location.pathname !== "/buscar") {
      navigate(`/buscar?q=${encodeURIComponent(valor)}`);
    }
  };

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch {
    } finally {
      localStorage.removeItem("@fiecfy:token");
      localStorage.removeItem("@fiecfy:user");
      toast.success("Você saiu da sua conta.");
      navigate("/login");
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-black/95 backdrop-blur-md px-4 md:px-6 py-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-white/5">
      <div className="flex items-center gap-2">
        <Link
          to="/"
          className="flex items-center gap-2 text-white font-extrabold tracking-tight"
          title="THEUfy"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-8 h-8 text-spotify-green fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span className="hidden lg:inline text-lg">THEUfy</span>
        </Link>
      </div>

      <div className="flex items-center justify-center gap-2.5 w-full max-w-xl mx-auto">
        <Link
          to="/"
          title="Início"
          className={`p-3 rounded-full transition shrink-0 ${
            location.pathname === "/"
              ? "bg-spotify-card text-white"
              : "bg-spotify-dark text-spotify-subtext hover:text-white hover:scale-105"
          }`}
        >
          <Home size={20} />
        </Link>

        <div className="relative flex-1">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-spotify-subtext pointer-events-none"
          />
          <input
            type="text"
            value={valorBusca}
            onFocus={() => {
              if (location.pathname !== "/buscar") {
                navigate("/buscar");
              }
            }}
            onChange={handleSearchChange}
            placeholder="O que você quer ouvir?"
            className="w-full bg-spotify-dark hover:bg-spotify-card focus:bg-spotify-card text-sm text-white placeholder-spotify-subtext pl-11 pr-4 py-3 rounded-full border border-transparent hover:border-white/10 focus:border-white/30 focus:outline-none transition"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 justify-end">
        <Link
          to="/perfil"
          title="Ver perfil"
          className={`flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border transition ${
            location.pathname === "/perfil"
              ? "bg-spotify-card border-white/30"
              : "bg-spotify-dark hover:bg-spotify-card border-white/10"
          }`}
        >
          <img
            src={avatarSrc}
            alt={displayName}
            className="w-7 h-7 rounded-full object-cover shrink-0"
          />
          <span className="text-xs font-semibold text-white hidden sm:inline max-w-[110px] truncate">
            {displayName}
          </span>
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title="Sair"
          className="flex items-center gap-1.5 text-xs font-semibold bg-spotify-dark hover:bg-red-500/20 hover:text-red-400 px-3 py-2 rounded-full transition"
        >
          <LogOut size={15} />
          <span className="hidden sm:inline">Sair</span>
        </button>
      </div>
    </header>
  );
}
