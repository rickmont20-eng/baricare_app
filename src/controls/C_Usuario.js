import { E_Usuario } from '../entities/E_Usuario';
import { E_RegistroHidratacao } from '../entities/E_RegistroHidratacao';
import { E_Suplemento } from '../entities/E_Suplemento';
import { E_Refeicao } from '../entities/E_Refeicao';
import { E_HistoricoPeso } from '../entities/E_HistoricoPeso';
import { E_IntercorrenciaSintoma } from '../entities/E_IntercorrenciaSintoma';
import { C_BloqueioNotificacao } from './C_BloqueioNotificacao';

export class C_Usuario {
  // SD09: carregarDadosPerfil()
  static carregarDadosPerfil(usuarioId) {
    const usuario = E_Usuario.consultarDadosUsuario(usuarioId);
    if (!usuario) return null;

    const diasPosOp = usuario.calcularDiasPosOp();
    const faseDieta = usuario.obterFaseAtualDieta();
    const metaHidratacaoMl = usuario.calcularMetaHidratacaoDiaria();
    const totalHidratacaoHojeMl = E_RegistroHidratacao.obterVolumeTotalDia(usuarioId);
    const suplementos = C_BloqueioNotificacao.aplicarRegraBloqueio(usuarioId);
    const refeicoes = E_Refeicao.listarPorUsuario(usuarioId);
    const historicoPeso = E_HistoricoPeso.listarPorUsuario(usuarioId);
    const intercorrencias = E_IntercorrenciaSintoma.listarPorUsuario(usuarioId);

    const primeiroPeso = historicoPeso[0]?.pesoKg ?? usuario.pesoInicialKg;
    const ultimoPeso = historicoPeso[historicoPeso.length - 1]?.pesoKg ?? usuario.pesoAtualKg;
    const eliminadoKg = Math.max(0, Number(primeiroPeso) - Number(ultimoPeso)).toFixed(1);

    return {
      usuario,
      diasPosOp,
      faseDieta,
      metaHidratacaoMl,
      doseGoleSugeridaMl: usuario.obterDoseGoleSugeridaMl(),
      exibirCardAnticoncepcional: usuario.deveExibirCardAnticoncepcional(),
      adaptacoesClinicas: usuario.obterAdaptacoesClinicas(),
      totalHidratacaoHojeMl,
      restanteMl: Math.max(0, metaHidratacaoMl - totalHidratacaoHojeMl),
      percentualHidratacao: Math.min(
        100,
        Math.round((totalHidratacaoHojeMl / metaHidratacaoMl) * 100)
      ),
      suplementos,
      refeicoes,
      historicoPeso,
      intercorrencias,
      eliminadoKg,
    };
  }

  static alternarStatusSuplemento(usuarioId, idSuplemento) {
    const lista = E_Suplemento.consultarSuplementosExistentes(usuarioId);
    const alvo = lista.find((s) => Number(s.id) === Number(idSuplemento));
    if (!alvo) return lista;
    const proximo = alvo.status === 'TOMADO' ? 'PENDENTE' : 'TOMADO';
    alvo.atualizarStatusNotificacao(proximo, proximo === 'TOMADO' ? '' : alvo.motivoBloqueio);
    return E_Suplemento.consultarSuplementosExistentes(usuarioId);
  }
}