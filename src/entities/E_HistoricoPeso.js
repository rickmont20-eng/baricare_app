import { bancoDados } from '../database/BancoDadosSQLite';

export class E_HistoricoPeso {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.usuarioId = dados.usuario_id ?? dados.usuarioId;
    this.pesoKg = Number(dados.peso_kg ?? dados.pesoKg) || 0;
    this.dataRegistro =
      dados.data_registro ?? dados.dataRegistro ?? new Date().toISOString().split('T')[0];
    this.observacao = dados.observacao ?? '';
  }

  // SD06: salvarPeso() : void
  salvarPeso() {
    const res = bancoDados.executar(
      `INSERT INTO historico_peso (usuario_id, peso_kg, data_registro, observacao)
       VALUES (?, ?, ?, ?);`,
      [this.usuarioId, this.pesoKg, this.dataRegistro, this.observacao]
    );
    this.id = res.lastInsertRowid;
  }

  static listarPorUsuario(usuarioId) {
    return bancoDados
      .consultarTodos(
        'SELECT * FROM historico_peso WHERE usuario_id = ? ORDER BY id ASC;',
        [usuarioId]
      )
      .map((r) => new E_HistoricoPeso(r));
  }
}