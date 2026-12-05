import { E_Refeicao } from '../entities/E_Refeicao';
import { E_Suplemento } from '../entities/E_Suplemento';

function horaParaMinutos(horaStr) {
  if (!horaStr || !horaStr.includes(':')) return null;
  const [h, m] = horaStr.split(':').map(Number);
  return h * 60 + m;
}

function minutosParaHora(totalMin) {
  const normalizado = ((totalMin % 1440) + 1440) % 1440;
  const h = String(Math.floor(normalizado / 60)).padStart(2, '0');
  const m = String(normalizado % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export class C_BloqueioNotificacao {
  // SD03: registrarRefeicao(dados)
  static registrarRefeicao(usuarioId, dados) {
    const agora = new Date();
    const horarioRef =
      dados.horario ||
      agora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const refeicao = new E_Refeicao({
      usuarioId,
      tipologia: dados.tipologia,
      horario: horarioRef,
      observacao: dados.observacao,
      registradoEm: agora.toISOString(),
    });

    refeicao.salvarRefeicao();
    const janela = refeicao.calcularJanelaBloqueio();

    const refMin = horaParaMinutos(horarioRef);
    const pendentes = E_Suplemento.consultarHorariosPendentes(usuarioId);

    if (refMin !== null) {
      pendentes.forEach((sup) => {
        const supMin = horaParaMinutos(sup.horarioAgendado);
        if (supMin !== null && Math.abs(supMin - refMin) <= 30) {
          const novoHorario = minutosParaHora(refMin + 35);
          sup.reagendarAlerta(
            novoHorario,
            `RN03: Reagendado para ${novoHorario} (janela de 30 min pós-refeição até ${janela.fimFormatado}).`
          );
        }
      });
    }

    return {
      refeicao,
      janelaBloqueio: janela,
    };
  }

  // SD08: verificarJanelaBloqueioAtiva()
  static verificarJanelaBloqueioAtiva(usuarioId, agora = new Date()) {
    const refeicoes = E_Refeicao.listarPorUsuario(usuarioId);
    const ultimaRefeicao = refeicoes[0];
    if (!ultimaRefeicao) {
      return { ativa: false, ateFormatado: null };
    }

    const janela = ultimaRefeicao.calcularJanelaBloqueio();
    const ativa = janela.fim > agora;
    return {
      ativa,
      ateFormatado: janela.fimFormatado,
    };
  }

  // SD08: aplicarRegraBloqueio()
  static aplicarRegraBloqueio(usuarioId, agora = new Date()) {
    const janelaStatus = this.verificarJanelaBloqueioAtiva(usuarioId, agora);
    const pendentes = E_Suplemento.consultarHorariosPendentes(usuarioId);

    pendentes.forEach((sup) => {
      if (janelaStatus.ativa) {
        sup.atualizarStatusNotificacao(
          'BLOQUEADO',
          `RN03: Bloqueado durante janela pós-refeição até ${janelaStatus.ateFormatado}.`
        );
      } else if (sup.status === 'BLOQUEADO' && sup.motivoBloqueio.startsWith('RN03')) {
        sup.atualizarStatusNotificacao('PENDENTE', '');
      }
    });

    return E_Suplemento.consultarSuplementosExistentes(usuarioId);
  }
}