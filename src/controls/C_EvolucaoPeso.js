import { E_HistoricoPeso } from '../entities/E_HistoricoPeso';
import { E_Usuario } from '../entities/E_Usuario';

export class C_EvolucaoPeso {
  // SD06: registrarPeso(pesoKg, data)
  static registrarPeso(usuarioId, pesoKg, data) {
    const dataRef = data || new Date().toISOString().split('T')[0];
    const registro = new E_HistoricoPeso({
      usuarioId,
      pesoKg: Number(pesoKg),
      dataRegistro: dataRef,
    });
    registro.salvarPeso();

    const usuario = E_Usuario.consultarDadosUsuario(usuarioId);
    if (usuario) {
      usuario.atualizarPesoAtual(Number(pesoKg));
    }

    const historico = E_HistoricoPeso.listarPorUsuario(usuarioId);
    const primeiro = historico[0]?.pesoKg ?? Number(pesoKg);
    const ultimo = historico[historico.length - 1]?.pesoKg ?? Number(pesoKg);
    const eliminadoKg = Math.max(0, Number(primeiro) - Number(ultimo)).toFixed(1);

    return {
      registro,
      historico,
      eliminadoKg,
    };
  }
}