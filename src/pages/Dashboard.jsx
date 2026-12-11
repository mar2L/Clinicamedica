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
export default function Dashboard({
  modoVisual,
  usarSupabase,
  pacientes = [],
  consultas = [],
}) {
  const totalPacientes = pacientes.length;
  const faturamentoPrevisto = pacientes.reduce(
    (acc, item) => acc + (Number(item.valor_consulta) || 0),
    0
  );
  const consultasConfirmadas = consultas.filter(
    (item) => item.situacao === "Confirmada"
  ).length;
  const aguardandoAtendimento = consultas.filter(
    (item) => item.situacao === "Aguardando"
  ).length;
  const origemDados = usarSupabase
    ? "conectado ao Supabase"
    : modoVisual
    ? "Modo Visual (salvo localmente)"
    : "armazenamento local";
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Painel da Clínica</h1>
          <p>Resumo diário de pacientes, consultas e faturamento ({origemDados})</p>
        </div>
      </div>
      <div className="grid-cards">
        <div className="card">
          <div className="stat-label">Pacientes Cadastrados</div>
          <div className="stat-value">{totalPacientes}</div>
          <div className="stat-hint">Base ativa da recepção</div>
        </div>
        <div className="card">
          <div className="stat-label">Receita em Consultas</div>
          <div className="stat-value">{formatarMoeda(faturamentoPrevisto)}</div>
          <div className="stat-hint">Soma dos atendimentos</div>
        </div>
        <div className="card">
          <div className="stat-label">Consultas Confirmadas</div>
          <div className="stat-value">{consultasConfirmadas}</div>
          <div className="stat-hint">Agenda validada</div>
        </div>
        <div className="card">
          <div className="stat-label">Em Sala de Espera</div>
          <div className="stat-value">{aguardandoAtendimento}</div>
          <div className="stat-hint">Aguardando chamada</div>
        </div>
      </div>
      <div className="card">
        <div className="table-toolbar">
          <h2>Agenda do Dia ({consultas.length})</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Horário</th>
                <th>Paciente</th>
                <th>Médico Responsável</th>
                <th>Especialidade</th>
                <th className="th-right">Situação</th>
              </tr>
            </thead>
            <tbody>
              {consultas.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ color: "var(--ink-soft)" }}>
                    Nenhuma consulta agendada. Acesse <strong>Consultas</strong> para marcar.
                  </td>
                </tr>
              ) : (
                consultas.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td className="cell-mono">{item.horario}</td>
                    <td>
                      <div className="cell-person">
                        <span className="avatar-chip">{iniciais(item.paciente_nome)}</span>
                        <strong>{item.paciente_nome}</strong>
                      </div>
                    </td>
                    <td>{item.medico}</td>
                    <td>{item.especialidade}</td>
                    <td className="td-right">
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