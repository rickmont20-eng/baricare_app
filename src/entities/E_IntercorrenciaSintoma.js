import { bancoDados } from '../database/BancoDadosSQLite';

export class E_IntercorrenciaSintoma {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.usuarioId = dados.usuario_id ?? dados.usuarioId;
    this.tipologia = dados.tipologia ?? '';
    this.observacao = dados.observacao ?? '';
    this.dataRegistro =
      dados.data_registro ?? dados.dataRegistro ?? new Date().toISOString().split('T')[0];
  }

  // SD07: salvarIntercorrencia() : void
  salvarIntercorrencia() {
    const res = bancoDados.executar(
      `INSERT INTO intercorrencias_sintomas (usuario_id, tipologia, observacao, data_registro)
       VALUES (?, ?, ?, ?);`,
      [this.usuarioId, this.tipologia, this.observacao, this.dataRegistro]
    );
    this.id = res.lastInsertRowid;
  }

  static listarPorUsuario(usuarioId) {
    return bancoDados
      .consultarTodos(
        'SELECT * FROM intercorrencias_sintomas WHERE usuario_id = ? ORDER BY id DESC;',
        [usuarioId]
      )
      .map((r) => new E_IntercorrenciaSintoma(r));
  }
}