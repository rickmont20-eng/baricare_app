import { bancoDados } from '../database/BancoDadosSQLite';

export class E_Suplemento {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.usuarioId = dados.usuario_id ?? dados.usuarioId;
    this.nome = dados.nome ?? '';
    this.nutriente = dados.nutriente ?? 'MULTIVITAMINICO';
    this.horarioAgendado = dados.horario_agendado ?? dados.horarioAgendado ?? '09:00';
    this.status = dados.status ?? 'PENDENTE';
    this.motivoBloqueio = dados.motivo_bloqueio ?? dados.motivoBloqueio ?? '';
  }

  // SD05: consultarSuplementosExistentes()
  static consultarSuplementosExistentes(usuarioId) {
    return bancoDados
      .consultarTodos(
        'SELECT * FROM suplementos WHERE usuario_id = ? ORDER BY horario_agendado ASC;',
        [usuarioId]
      )
      .map((r) => new E_Suplemento(r));
  }

  // SD08: consultarHorariosPendentes()
  static consultarHorariosPendentes(usuarioId) {
    return bancoDados
      .consultarTodos(
        "SELECT * FROM suplementos WHERE usuario_id = ? AND status != 'TOMADO' ORDER BY horario_agendado ASC;",
        [usuarioId]
      )
      .map((r) => new E_Suplemento(r));
  }

  // SD05: salvar()
  salvar() {
    const res = bancoDados.executar(
      `INSERT INTO suplementos (usuario_id, nome, nutriente, horario_agendado, status, motivo_bloqueio)
       VALUES (?, ?, ?, ?, ?, ?);`,
      [
        this.usuarioId,
        this.nome,
        this.nutriente,
        this.horarioAgendado,
        this.status,
        this.motivoBloqueio,
      ]
    );
    this.id = res.lastInsertRowid;
  }

  // SD03 & SD05: reagendarAlerta() : void
  reagendarAlerta(novoHorario, motivo = '') {
    if (novoHorario) {
      this.horarioAgendado = novoHorario;
    }
    this.motivoBloqueio = motivo;
    bancoDados.executar(
      'UPDATE suplementos SET horario_agendado = ?, status = ?, motivo_bloqueio = ? WHERE id = ?;',
      [this.horarioAgendado, this.status, this.motivoBloqueio, this.id]
    );
  }

  // SD08: atualizarStatusNotificacao()
  atualizarStatusNotificacao(novoStatus, motivo = '') {
    this.status = novoStatus;
    this.motivoBloqueio = motivo;
    bancoDados.executar(
      'UPDATE suplementos SET status = ?, motivo_bloqueio = ? WHERE id = ?;',
      [this.status, this.motivoBloqueio, this.id]
    );
  }
}