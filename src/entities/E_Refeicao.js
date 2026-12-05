import { bancoDados } from '../database/BancoDadosSQLite';

export class E_Refeicao {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.usuarioId = dados.usuario_id ?? dados.usuarioId;
    this.tipologia = dados.tipologia ?? 'Lanche';
    this.horario = dados.horario ?? '';
    this.observacao = dados.observacao ?? '';
    this.registradoEm = dados.registrado_em ?? dados.registradoEm ?? new Date().toISOString();
  }

  // SD03: salvarRefeicao() : void
  salvarRefeicao() {
    const res = bancoDados.executar(
      `INSERT INTO refeicoes (usuario_id, tipologia, horario, observacao, registrado_em)
       VALUES (?, ?, ?, ?, ?);`,
      [this.usuarioId, this.tipologia, this.horario, this.observacao, this.registradoEm]
    );
    this.id = res.lastInsertRowid;
  }

  // SD03: calcularJanelaBloqueio() : void (30 min pós-refeição - RN03)
  calcularJanelaBloqueio() {
    const refTime = new Date(this.registradoEm);
    const fimJanela = new Date(refTime.getTime() + 30 * 60000);
    return {
      inicio: refTime,
      fim: fimJanela,
      fimFormatado: fimJanela.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }

  static listarPorUsuario(usuarioId) {
    return bancoDados
      .consultarTodos(
        'SELECT * FROM refeicoes WHERE usuario_id = ? ORDER BY id DESC;',
        [usuarioId]
      )
      .map((r) => new E_Refeicao(r));
  }
}