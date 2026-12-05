import { bancoDados } from '../database/BancoDadosSQLite';

export class E_RegistroHidratacao {
  constructor(dados = {}) {
    this.id = dados.id ?? null;
    this.usuarioId = dados.usuario_id ?? dados.usuarioId;
    this.volumeMl = Number(dados.volume_ml ?? dados.volumeMl) || 0;
    const agora = new Date().toISOString();
    this.dataDia = dados.data_dia ?? dados.dataDia ?? agora.split('T')[0];
    this.registradoEm = dados.registrado_em ?? dados.registradoEm ?? agora;
  }

  // SD04: salvarRegistro() : void
  salvarRegistro() {
    const res = bancoDados.executar(
      `INSERT INTO registros_hidratacao (usuario_id, volume_ml, data_dia, registrado_em)
       VALUES (?, ?, ?, ?);`,
      [this.usuarioId, this.volumeMl, this.dataDia, this.registradoEm]
    );
    this.id = res.lastInsertRowid;
  }

  // SD04: obterVolumeTotalDia() : int
  static obterVolumeTotalDia(usuarioId, dataDia = new Date().toISOString().split('T')[0]) {
    const row = bancoDados.consultarUm(
      'SELECT COALESCE(SUM(volume_ml), 0) AS total FROM registros_hidratacao WHERE usuario_id = ? AND data_dia = ?;',
      [usuarioId, dataDia]
    );
    return Number(row?.total) || 0;
  }
}