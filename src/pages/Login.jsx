import { useState } from "react";
import { supabase } from "../lib/supabase";
import "./Login.css";
export default function Login({ onEntrarModoVisual }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  async function handleLogin(e) {
    e.preventDefault();
    setErro("");
    if (!supabase) {
      setErro("Configure o .env ou use o acesso rápido abaixo.");
      return;
    }
    setCarregando(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });
      if (error) throw error;
    } catch (err) {
      setErro(err.message || "Falha ao autenticar. Verifique e-mail e senha.");
    } finally {
      setCarregando(false);
    }
  }
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">+</div>
          <h1>Clínica Vida & Saúde</h1>
          <p>Recepção, prontuários e agenda médica</p>
        </div>
        <form className="login-form" onSubmit={handleLogin}>
          <label className="login-label">
            E-mail institucional
            <input
              type="email"
              className="input"
              placeholder="recepcao@clinicavida.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="login-label">
            Senha
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
            />
          </label>
          {erro && <div className="login-error">{erro}</div>}
          <button type="submit" className="btn-primary" disabled={carregando}>
            {carregando ? "Entrando..." : "Acessar Painel"}
          </button>
        </form>
        <div className="login-divider">ou visualize sem senha</div>
        <button
          type="button"
          className="visual-btn"
          onClick={onEntrarModoVisual}
        >
          Explorar no Modo Visual
        </button>
      </div>
    </div>
  );
}