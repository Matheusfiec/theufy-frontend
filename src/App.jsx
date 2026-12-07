import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { PlayerProvider } from "./contexts/PlayerContext";
import PrivateRoute from "./components/PrivateRoute";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import PlayerBar from "./components/PlayerBar";
import CreatePlaylistModal from "./components/CreatePlaylistModal";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import SearchPage from "./pages/SearchPage";
import AlbumDetailsPage from "./pages/AlbumDetailsPage";
import PlaylistDetailsPage from "./pages/PlaylistDetailsPage";
import ProfilePage from "./pages/ProfilePage";
import api from "./services/api";
import CriarConteudo from "./pages/CriarConteudo";
import NowPlayingSidebar from "./components/NowPlayingSidebar";

function MainLayout() {
  const [playlists, setPlaylists] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [songToSelectPlaylist, setSongToSelectPlaylist] = useState(null);
  const [showNowPlaying, setShowNowPlaying] = useState(true);

  const loadPlaylists = async () => {
    try {
      const res = await api.get("/playlists?minhas=1");
      setPlaylists(res.data.data || []);
    } catch {}
  };

  useEffect(() => {
    loadPlaylists();
  }, []);

  const confirmAddToPlaylist = async (playlist, song) => {
    try {
      let songId = song.id;

      if (!songId && song.audio_url) {
        const resImport = await api.post("/deezer/importar", {
          nome: song.nome,
          duracao: song.duracao || 30,
          audio_url: song.audio_url,
          artista: {
            nome: song.artista?.nome || "Artista",
            foto_url: song.artista?.foto_url || null,
          },
          album: {
            nome: song.album?.nome || "Single",
            capa_url: song.album?.capa_url || null,
          },
        });
        songId = resImport.data.data?.id;
      }

      await api.post(`/playlists/${playlist.id}/musicas`, { song_id: songId });
      toast.success(`"${song.nome}" adicionada à playlist "${playlist.nome}"!`);
      setSongToSelectPlaylist(null);
      loadPlaylists();
    } catch (err) {
      toast.error(
        err.response?.data?.mensagem || "Não foi possível adicionar a música.",
      );
    }
  };

  const handleAddSongToPlaylist = (song) => {
    if (playlists.length === 0) {
      toast.info("Crie uma playlist primeiro na barra lateral!");
      setIsModalOpen(true);
      return;
    }
    if (playlists.length === 1) {
      confirmAddToPlaylist(playlists[0], song);
      return;
    }
    setSongToSelectPlaylist(song);
  };

  return (
    <div className="h-screen flex flex-col bg-black text-white overflow-hidden">
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          playlists={playlists}
          onOpenCreatePlaylist={() => setIsModalOpen(true)}
        />

        <main className="flex-1 bg-spotify-black md:my-2 md:mr-2 md:rounded-xl overflow-y-auto">
          <Header searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  playlists={playlists}
                  onAddSongToPlaylist={handleAddSongToPlaylist}
                />
              }
            />
            <Route
              path="/buscar"
              element={
                <SearchPage
                  searchQuery={searchQuery}
                  onAddSongToPlaylist={handleAddSongToPlaylist}
                />
              }
            />
            <Route
              path="/album/:id"
              element={
                <AlbumDetailsPage
                  onAddSongToPlaylist={handleAddSongToPlaylist}
                />
              }
            />
            <Route
              path="/playlist/:id"
              element={
                <PlaylistDetailsPage onDeleted={() => loadPlaylists()} />
              }
            />
            <Route path="/perfil" element={<ProfilePage />} />
            <Route path="/criar" element={<CriarConteudo />} />
          </Routes>
        </main>

        {showNowPlaying && (
          <NowPlayingSidebar
            onClose={() => setShowNowPlaying(false)}
            onAddSongToPlaylist={handleAddSongToPlaylist}
          />
        )}
      </div>

      <PlayerBar />

      <CreatePlaylistModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(newPl) => setPlaylists((prev) => [newPl, ...prev])}
      />

      {songToSelectPlaylist && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-spotify-card w-full max-w-sm rounded-2xl p-5 border border-white/10 shadow-2xl">
            <h3 className="text-base font-bold mb-1">Adicionar à playlist</h3>
            <p className="text-xs text-spotify-subtext mb-4 truncate">
              Música: {songToSelectPlaylist.nome}
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => confirmAddToPlaylist(pl, songToSelectPlaylist)}
                  className="w-full text-left px-3.5 py-2.5 rounded-lg bg-spotify-dark hover:bg-spotify-hover text-sm font-medium transition flex items-center justify-between"
                >
                  <span className="truncate">{pl.nome}</span>
                  <span className="text-xs text-spotify-green">
                    + Adicionar
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSongToSelectPlaylist(null)}
              className="mt-4 w-full text-center text-xs text-spotify-subtext hover:text-white py-1.5"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <PlayerProvider>
        <Toaster richColors position="top-right" theme="dark" />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <PrivateRoute>
                <MainLayout />
              </PrivateRoute>
            }
          />
        </Routes>
      </PlayerProvider>
    </BrowserRouter>
  );
}
