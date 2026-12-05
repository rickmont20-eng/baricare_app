import { E_RegistroHidratacao } from '../entities/E_RegistroHidratacao';

export class C_Hidratacao {
  // SD04: persistirHidratacao(volumeML)
  static persistirHidratacao(usuarioId, volumeML) {
    const registro = new E_RegistroHidratacao({
      usuarioId,
      volumeMl: Number(volumeML),
    });
    registro.salvarRegistro();
    const totalMLAcumulado = E_RegistroHidratacao.obterVolumeTotalDia(usuarioId);
    return {
      registro,
      totalMLAcumulado,
    };
  }

  static obterTotalHoje(usuarioId) {
    return E_RegistroHidratacao.obterVolumeTotalDia(usuarioId);
  }
}