import { useState } from "react";
function iniciais(nome = "") {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || "")
    .join("")
    .toUpperCase() || "PC";
}
export default function Consultas({
  pacientes = [],
  consultas = [],
  onAgendarConsulta,
  onRemoverConsulta,
}) {
  const [pacienteNome, setPacienteNome] = useState("");
  const [medico, setMedico] = useState("Dr. Ricardo Nogueira");
  const [especialidade, setEspecialidade] = useState("Clínica Geral");
  const [horario, setHorario] = useState("10:00");
  const [situacao, setSituacao] = useState("Confirmada");
  const [salvando, setSalvando] = useState(false);
  async function handleSubmit(e) {
    e.preventDefault();
    if (!pacienteNome.trim() || salvando) return;
    setSalvando(true);
    try {
      await onAgendarConsulta({
        paciente_nome: pacienteNome,
        medico,
        especialidade,
        horario,
        situacao,
      });
      setPacienteNome("");
      setMedico("Dr. Ricardo Nogueira");
      setEspecialidade("Clínica Geral");
      setHorario("10:00");
      setSituacao("Confirmada");
    } finally {
      setSalvando(false);
    }
  }
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Agenda de Consultas</h1>
          <p>Agendamento de horários, médicos e triagem na recepção</p>
        </div>
      </div>
      <div className="card" style={{ marginBottom: "22px" }}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: "14px" }}>
          Agendar Consulta
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <input
              type="text"
              className="input"
              list="lista-pacientes-clinica"
              placeholder="Nome do paciente"
              value={pacienteNome}
              onChange={(e) => setPacienteNome(e.target.value)}
              required
            />
            <datalist id="lista-pacientes-clinica">
              {pacientes.map((item) => (
                <option key={item.id} value={item.nome}>
                  {item.convenio}
                </option>
              ))}
            </datalist>
            <input
              type="text"
              className="input"
              placeholder="Médico responsável"
              value={medico}
              onChange={(e) => setMedico(e.target.value)}
              required
            />
            <input
              type="text"
              className="input"
              placeholder="Especialidade"
              value={especialidade}
              onChange={(e) => setEspecialidade(e.target.value)}
              required
            />
            <input
              type="time"
              className="input"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              required
            />
            <select
              className="select"
              value={situacao}
              onChange={(e) => setSituacao(e.target.value)}
            >
              <option value="Confirmada">Confirmada</option>
              <option value="Aguardando">Aguardando</option>
              <option value="Concluída">Concluída</option>
            </select>
          </div>
          <button type="submit" className="btn-primary" disabled={salvando}>
            {salvando ? "Salvando..." : "Confirmar Agendamento"}
          </button>
        </form>
      </div>
      <div className="card">
        <div className="table-toolbar">
          <h2>Consultas Marcadas ({consultas.length})</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Horário</th>
                <th>Paciente</th>
                <th>Médico</th>
                <th>Especialidade</th>
                <th>Situação</th>
                <th className="th-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {consultas.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--ink-soft)" }}>
                    Nenhuma consulta agendada.
                  </td>
                </tr>
              ) : (
                consultas.map((item) => (
                  <tr key={item.id}>
                    <td className="cell-mono">{item.horario}</td>
                    <td>
                      <div className="cell-person">
                        <span className="avatar-chip">
                          {iniciais(item.paciente_nome)}
                        </span>
                        <strong>{item.paciente_nome}</strong>
                      </div>
                    </td>
                    <td>{item.medico}</td>
                    <td>{item.especialidade}</td>
                    <td>
                      <span
                        className={`badge ${
                          item.situacao === "Confirmada"
                            ? "badge-confirmada"
                            : item.situacao === "Aguardando"
                            ? "badge-aguardando"
                            : ""
                        }`}
                      >
                        {item.situacao}
                      </span>
                    </td>
                    <td className="td-right">
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => onRemoverConsulta(item.id)}
                      >
                        Cancelar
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