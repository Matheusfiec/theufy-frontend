import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User } from "lucide-react";
import { toast } from "sonner";
import api from "../services/api";
import fundoTheufy from "../assets/fundo-theufy (1).jfif";

export default function LoginPage() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegister ? "/register" : "/login";
      const payload = isRegister
        ? { name, email, password, password_confirmation: passwordConfirmation }
        : { email, password };

      const response = await api.post(endpoint, payload);
      const { token, user } = response.data;

      localStorage.setItem("@fiecfy:token", token);
      localStorage.setItem("@fiecfy:user", JSON.stringify(user));

      toast.success(
        isRegister
          ? "Conta criada! E-mail de boas-vindas enviado."
          : "Login com sucesso!",
      );
      navigate("/");
    } catch (err) {
      const msg =
        err.response?.data?.mensagem ||
        "Falha na autenticação. Verifique as credenciais ou se o servidor está online.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4 bg-spotify-black">
      <img
        src={fundoTheufy}
        alt="Fundo THEUfy"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover z-0"
      />
      <div className="pointer-events-none fixed inset-0 bg-black/40 z-0" />

      <div className="relative z-10 w-full max-w-md bg-spotify-black/90 border border-white/10 rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-full bg-spotify-green/15 flex items-center justify-center mb-3">
            <svg
              viewBox="0 0 24 24"
              className="w-9 h-9 text-spotify-green fill-current"
              aria-hidden="true"
            >
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            {isRegister ? "Criar conta no THEUfy" : "Entrar no THEUfy"}
          </h1>
          <p className="text-xs text-spotify-subtext mt-1">
            Plataforma de streaming
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-spotify-subtext mb-1.5">
                Nome Completo
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-subtext"
                />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="w-full bg-spotify-dark border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-spotify-subtext mb-1.5">
              E-mail
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-subtext"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full bg-spotify-dark border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-spotify-subtext mb-1.5">
              Senha
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-subtext"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-spotify-dark border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
              />
            </div>
          </div>

          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-spotify-subtext mb-1.5">
                Confirmar Senha
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-spotify-subtext"
                />
                <input
                  type="password"
                  required
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-spotify-dark border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-spotify-green"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-spotify-green hover:bg-spotify-greenHover text-black font-bold py-3 rounded-full text-sm transition mt-2 disabled:opacity-50"
          >
            {loading ? "Aguarde..." : isRegister ? "Cadastrar" : "Entrar"}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/10 text-center">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-spotify-subtext hover:text-white underline transition"
          >
            {isRegister
              ? "Já tem uma conta? Faça login"
              : "Não tem conta? Cadastre-se no THEUfy"}
          </button>
        </div>
      </div>
    </div>
  );
}
