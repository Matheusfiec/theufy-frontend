import { useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import api from '../services/api';

export default function CreatePlaylistModal({ isOpen, onClose, onCreated }) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nome.trim()) return;

    setLoading(true);
    try {
      const response = await api.post('/playlists', { nome, descricao, publica: true });
      toast.success('Playlist criada com sucesso!');
      setNome('');
      setDescricao('');
      onCreated?.(response.data.data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.mensagem || 'Erro ao criar playlist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="bg-spotify-card w-full max-w-md rounded-2xl p-6 border border-white/10 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Nova Playlist</h2>
          <button type="button" onClick={onClose} className="text-spotify-subtext hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-spotify-subtext mb-1">
              Nome da Playlist
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Treino Pesado 2026"
              className="w-full bg-spotify-dark border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-spotify-subtext mb-1">
              Descrição (opcional)
            </label>
            <textarea
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Uma breve descrição da sua vibe..."
              className="w-full bg-spotify-dark border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-spotify-subtext hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-spotify-green hover:bg-spotify-greenHover text-black font-bold text-sm px-5 py-2 rounded-full transition disabled:opacity-50"
            >
              {loading ? 'Criando...' : 'Criar Playlist'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
