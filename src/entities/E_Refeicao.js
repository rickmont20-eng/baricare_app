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

  // SD03 / RF09 / RN03: calcula janela pós-refeição (padrão 30 min hidratação / 120 min suplementação)
  calcularJanelaBloqueio(duracaoMin = 30) {
    const baseDate = this.registradoEm ? new Date(this.registradoEm) : new Date();
    const inicio = new Date(baseDate.getTime());
    const fim = new Date(baseDate.getTime() + Number(duracaoMin) * 60 * 1000);

    const formatarHora = (data) =>
      data.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return {
      inicio,
      fim,
      inicioFormatado: formatarHora(inicio),
      fimFormatado: formatarHora(fim),
      duracaoMin: Number(duracaoMin),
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