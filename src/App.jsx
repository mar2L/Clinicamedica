import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Pacientes from "./pages/Pacientes";
import Consultas from "./pages/Consultas";
const VISUAL_MODE_KEY = "clinica_modo_visual";
const PACIENTES_STORAGE_KEY = "clinica_pacientes_v1";
const CONSULTAS_STORAGE_KEY = "clinica_consultas_v1";
const PACIENTES_INICIAIS = [
  {
    id: 1,
    nome: "Helena Vasconcelos",
    convenio: "Unimed",
    especialidade: "Cardiologia",
    valor_consulta: 280,
    status: "Ativo",
  },
  {
    id: 2,
    nome: "Eduardo Castilho",
    convenio: "Particular",
    especialidade: "Ortopedia",
    valor_consulta: 320,
    status: "Ativo",
  },
  {
    id: 3,
    nome: "Camila Tavares",
    convenio: "Bradesco Saúde",
    especialidade: "Dermatologia",
    valor_consulta: 250,
    status: "Retorno",
  },
];
const CONSULTAS_INICIAIS = [
  {
    id: 1,
    paciente_nome: "Helena Vasconcelos",
    medico: "Dra. Fernanda Bastos",
    especialidade: "Cardiologia",
    horario: "08:30",
    situacao: "Confirmada",
  },
  {
    id: 2,
    paciente_nome: "Eduardo Castilho",
    medico: "Dr. Ricardo Nogueira",
    especialidade: "Ortopedia",
    horario: "09:15",
    situacao: "Aguardando",
  },
];
function lerStorage(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return fallback;
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function salvarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {}
}
export default function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [modoVisual, setModoVisual] = useState(() => {
    try {
      return localStorage.getItem(VISUAL_MODE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [abaAtiva, setAbaAtiva] = useState("dashboard");
  const [pacientes, setPacientes] = useState(() =>
    lerStorage(PACIENTES_STORAGE_KEY, PACIENTES_INICIAIS)
  );
  const [consultas, setConsultas] = useState(() =>
    lerStorage(CONSULTAS_STORAGE_KEY, CONSULTAS_INICIAIS)
  );
  const [carregandoDados, setCarregandoDados] = useState(false);
  const usarSupabase = Boolean(session && !modoVisual && supabase);
  useEffect(() => {
    let ativo = true;
    if (!supabase) {
      setCheckingAuth(false);
      return;
    }
    async function verificarSessao() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (ativo) setSession(data?.session ?? null);
      } catch (error) {
        console.error(error);
      } finally {
        if (ativo) setCheckingAuth(false);
      }
    }
    verificarSessao();
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, novaSessao) => {
        if (ativo) setSession(novaSessao ?? null);
      }
    );
    return () => {
      ativo = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (!session && !modoVisual) return;
    let ativo = true;
    async function carregarDados() {
      if (!usarSupabase) {
        setPacientes(lerStorage(PACIENTES_STORAGE_KEY, PACIENTES_INICIAIS));
        setConsultas(lerStorage(CONSULTAS_STORAGE_KEY, CONSULTAS_INICIAIS));
        return;
      }
      setCarregandoDados(true);
      try {
        const [resPacientes, resConsultas] = await Promise.all([
          supabase
            .from("pacientes_clinica")
            .select("id, nome, convenio, especialidade, valor_consulta, status")
            .order("id", { ascending: false }),
          supabase
            .from("consultas_clinica")
            .select("id, paciente_nome, medico, especialidade, horario, situacao")
            .order("id", { ascending: false }),
        ]);
        if (resPacientes.error) throw resPacientes.error;
        if (resConsultas.error) throw resConsultas.error;
        if (ativo) {
          setPacientes(resPacientes.data ?? []);
          setConsultas(resConsultas.data ?? []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (ativo) setCarregandoDados(false);
      }
    }
    carregarDados();
    return () => {
      ativo = false;
    };
  }, [session, modoVisual, usarSupabase]);
  async function adicionarPaciente({
    nome,
    convenio,
    especialidade,
    valor_consulta,
    status,
  }) {
    const novoPaciente = {
      id: Date.now(),
      nome: nome.trim(),
      convenio: convenio || "Particular",
      especialidade: especialidade.trim() || "Clínica Geral",
      valor_consulta: Number(valor_consulta) || 0,
      status: status || "Ativo",
    };
    if (usarSupabase) {
      const { data, error } = await supabase
        .from("pacientes_clinica")
        .insert({
          nome: novoPaciente.nome,
          convenio: novoPaciente.convenio,
          especialidade: novoPaciente.especialidade,
          valor_consulta: novoPaciente.valor_consulta,
          status: novoPaciente.status,
        })
        .select("id, nome, convenio, especialidade, valor_consulta, status")
        .single();
      if (error) {
        console.error(error);
        return;
      }
      setPacientes((prev) => [data, ...prev]);
      return;
    }
    setPacientes((prev) => {
      const atualizado = [novoPaciente, ...prev];
      salvarStorage(PACIENTES_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  async function removerPaciente(id) {
    if (usarSupabase) {
      const { error } = await supabase
        .from("pacientes_clinica")
        .delete()
        .eq("id", id);
      if (error) {
        console.error(error);
        return;
      }
      setPacientes((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setPacientes((prev) => {
      const atualizado = prev.filter((item) => item.id !== id);
      salvarStorage(PACIENTES_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  async function agendarConsulta({
    paciente_nome,
    medico,
    especialidade,
    horario,
    situacao,
  }) {
    const novaConsulta = {
      id: Date.now(),
      paciente_nome: paciente_nome.trim(),
      medico: medico.trim() || "Dr. Ricardo Nogueira",
      especialidade: especialidade.trim() || "Clínica Geral",
      horario: horario || "09:00",
      situacao: situacao || "Confirmada",
    };
    if (usarSupabase) {
      const { data, error } = await supabase
        .from("consultas_clinica")
        .insert({
          paciente_nome: novaConsulta.paciente_nome,
          medico: novaConsulta.medico,
          especialidade: novaConsulta.especialidade,
          horario: novaConsulta.horario,
          situacao: novaConsulta.situacao,
        })
        .select("id, paciente_nome, medico, especialidade, horario, situacao")
        .single();
      if (error) {
        console.error(error);
        return;
      }
      setConsultas((prev) => [data, ...prev]);
      return;
    }
    setConsultas((prev) => {
      const atualizado = [novaConsulta, ...prev];
      salvarStorage(CONSULTAS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  async function removerConsulta(id) {
    if (usarSupabase) {
      const { error } = await supabase
        .from("consultas_clinica")
        .delete()
        .eq("id", id);
      if (error) {
        console.error(error);
        return;
      }
      setConsultas((prev) => prev.filter((item) => item.id !== id));
      return;
    }
    setConsultas((prev) => {
      const atualizado = prev.filter((item) => item.id !== id);
      salvarStorage(CONSULTAS_STORAGE_KEY, atualizado);
      return atualizado;
    });
  }
  function ativarModoVisual() {
    try {
      localStorage.setItem(VISUAL_MODE_KEY, "true");
    } catch {}
    setModoVisual(true);
  }
  async function sair() {
    try {
      localStorage.removeItem(VISUAL_MODE_KEY);
    } catch {}
    setModoVisual(false);
    if (supabase && session) {
      await supabase.auth.signOut();
    }
    setSession(null);
  }
  if (checkingAuth) {
    return <div className="loading-screen">Carregando sistema da clínica...</div>;
  }
  if (!session && !modoVisual) {
    return <Login onEntrarModoVisual={ativarModoVisual} />;
  }
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand">
            <div className="brand-badge">+</div>
            <div>
              <div className="brand-title">Clínica Vida</div>
              <div className="brand-sub">Gestão Médica</div>
            </div>
          </div>
          <nav className="nav-list">
            <button
              className={`nav-btn ${abaAtiva === "dashboard" ? "active" : ""}`}
              onClick={() => setAbaAtiva("dashboard")}
            >
              Painel Geral
            </button>
            <button
              className={`nav-btn ${abaAtiva === "pacientes" ? "active" : ""}`}
              onClick={() => setAbaAtiva("pacientes")}
            >
              Pacientes
            </button>
            <button
              className={`nav-btn ${abaAtiva === "consultas" ? "active" : ""}`}
              onClick={() => setAbaAtiva("consultas")}
            >
              Consultas
            </button>
          </nav>
        </div>
        <div className="sidebar-footer">
          <div className="mode-pill">
            {modoVisual
              ? "Modo Visual Ativo"
              : usarSupabase
              ? session?.user?.email
              : "Modo Local"}
          </div>
          <button className="logout-btn" onClick={sair}>
            Sair
          </button>
        </div>
      </aside>
      <main className="main-area">
        {carregandoDados && (
          <div
            style={{
              marginBottom: "14px",
              fontSize: "0.85rem",
              fontWeight: 600,
              color: "var(--primary-dark)",
            }}
          >
            Sincronizando dados...
          </div>
        )}
        {abaAtiva === "dashboard" && (
          <Dashboard
            modoVisual={modoVisual}
            usarSupabase={usarSupabase}
            pacientes={pacientes}
            consultas={consultas}
          />
        )}
        {abaAtiva === "pacientes" && (
          <Pacientes
            pacientes={pacientes}
            onAdicionarPaciente={adicionarPaciente}
            onRemoverPaciente={removerPaciente}
          />
        )}
        {abaAtiva === "consultas" && (
          <Consultas
            pacientes={pacientes}
            consultas={consultas}
            onAgendarConsulta={agendarConsulta}
            onRemoverConsulta={removerConsulta}
          />
        )}
      </main>
    </div>
  );
}