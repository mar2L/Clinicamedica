import { useState } from "react";
function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
function iniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase() || "PC";
}
export default function Pacientes({
  pacientes = [],
  onAdicionarPaciente,
  onRemoverPaciente,
}) {
  const [busca, setBusca] = useState("");
  const [nome, setNome] = useState("");
  const [convenio, setConvenio] = useState("Particular");
  const [especialidade, setEspecialidade] = useState("Clínica Geral");
  const [valorConsulta, setValorConsulta] = useState("220");
  const [status, setStatus] = useState("Ativo");
  const [salvando, setSalvando] = useState(false);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!nome.trim() || salvando) return;
    setSalvando(true);
    try {
      await onAdicionarPaciente({
        nome,
        convenio,
        especialidade,
        valor_consulta: Number(valorConsulta) || 0,
        status,
      });
      setNome("");
      setConvenio("Particular");
      setEspecialidade("Clínica Geral");
      setValorConsulta("220");
      setStatus("Ativo");
    } finally {
      setSalvando(false);
    }
  }
  const filtrados = pacientes.filter(
    (item) =>
      item.nome.toLowerCase().includes(busca.toLowerCase()) ||
      item.convenio.toLowerCase().includes(busca.toLowerCase()) ||
      item.especialidade.toLowerCase().includes(busca.toLowerCase())
  );
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cadastro de Pacientes</h1>
          <p>Controle de prontuários, convênios e especialidades</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: "14px" }}>Novo Paciente</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              placeholder="Nome completo do paciente"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
            <select
              className="select"
              value={convenio}
              onChange={(e) => setConvenio(e.target.value)}
            >
              <option value="Particular">Particular</option>
              <option value="Unimed">Unimed</option>
              <option value="Bradesco Saúde">Bradesco Saúde</option>
              <option value="Amil">Amil</option>
              <option value="SulAmérica">SulAmérica</option>
            </select>
            <input
              type="text"
              className="input"
              placeholder="Especialidade (ex: Cardiologia)"
              value={especialidade}
              onChange={(e) => setEspecialidade(e.target.value)}
              required
            />
            <input
              type="number"
              min="0"
              step="0.01"
              className="input"
              placeholder="Valor da consulta (R$)"
              value={valorConsulta}
              onChange={(e) => setValorConsulta(e.target.value)}
              required
            />
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="Ativo">Ativo</option>
              <option value="Retorno">Retorno</option>
              <option value="Alta">Alta</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={salvando}>
            {salvando ? "Salvando..." : "Cadastrar Paciente"}
          </button>
        </form>
      </div>
      <div className="card">
        <div className="table-toolbar">
          <h2>Pacientes Registrados ({filtrados.length})</h2>
          <input
            type="text"
            className="input"
            style={{ maxWidth: "290px" }}
            placeholder="Buscar paciente, convênio ou área..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Convênio</th>
                <th>Especialidade</th>
                <th className="th-right">Valor</th>
                <th>Status</th>
                <th className="th-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--ink-soft)" }}>
                    Nenhum paciente encontrado.
                  </td>
                </tr>
              ) : (
                filtrados.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="cell-person">
                        <span className="avatar-chip">{iniciais(item.nome)}</span>
                        <strong>{item.nome}</strong>
                      </div>
                    </td>
                    <td>{item.convenio}</td>
                    <td>{item.especialidade}</td>
                    <td className="td-right cell-mono">
                      {formatarMoeda(item.valor_consulta)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          item.status === "Ativo" ? "badge-confirmada" : ""
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="td-right">
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverPaciente(item.id)}
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}