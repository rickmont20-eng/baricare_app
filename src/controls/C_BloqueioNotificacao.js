import { E_Refeicao } from '../entities/E_Refeicao';
import { E_Suplemento } from '../entities/E_Suplemento';

const JANELA_HIDRATACAO_MIN = 30;      // RN03: 30 min pós-refeição para líquidos/hidratação
const JANELA_SUPLEMENTACAO_MIN = 120;  // RF09 / RN03: 2h (120 min) pós-refeição para suplementos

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

    const janelaHidratacao = refeicao.calcularJanelaBloqueio(JANELA_HIDRATACAO_MIN);
    const janelaSuplementacao = refeicao.calcularJanelaBloqueio(JANELA_SUPLEMENTACAO_MIN);

    const refMin = horaParaMinutos(horarioRef);
    const pendentes = E_Suplemento.consultarHorariosPendentes(usuarioId);

    if (refMin !== null) {
      pendentes.forEach((sup) => {
        const supMin = horaParaMinutos(sup.horarioAgendado);
        // RF09: janela de 2h (120 min) pós-refeição para suplementação
        if (supMin !== null && Math.abs(supMin - refMin) <= JANELA_SUPLEMENTACAO_MIN) {
          const novoHorario = minutosParaHora(refMin + JANELA_SUPLEMENTACAO_MIN + 5);
          sup.reagendarAlerta(
            novoHorario,
            `RF09: Reagendado para ${novoHorario} (janela de 2h pós-refeição até ${janelaSuplementacao.fimFormatado}).`
          );
        }
      });
    }

    return {
      refeicao,
      janelaBloqueio: {
        ...janelaSuplementacao,
        ativa: janelaHidratacao.fim > agora || janelaSuplementacao.fim > agora,
        ateFormatado: janelaSuplementacao.fimFormatado,
        hidratacaoAtiva: janelaHidratacao.fim > agora,
        fimHidratacao: janelaHidratacao.fimFormatado,
        suplementacaoAtiva: janelaSuplementacao.fim > agora,
        fimSuplementacao: janelaSuplementacao.fimFormatado,
      },
    };
  }

  // SD08: verificarJanelaBloqueioAtiva()
  static verificarJanelaBloqueioAtiva(usuarioId, agora = new Date()) {
    const refeicoes = E_Refeicao.listarPorUsuario(usuarioId);
    const ultimaRefeicao = refeicoes[0];
    if (!ultimaRefeicao) {
      return {
        ativa: false,
        ateFormatado: null,
        hidratacaoAtiva: false,
        fimHidratacao: null,
        suplementacaoAtiva: false,
        fimSuplementacao: null,
      };
    }

    const janelaHidratacao = ultimaRefeicao.calcularJanelaBloqueio(JANELA_HIDRATACAO_MIN);
    const janelaSuplementacao = ultimaRefeicao.calcularJanelaBloqueio(JANELA_SUPLEMENTACAO_MIN);

    const hidratacaoAtiva = janelaHidratacao.fim > agora;
    const suplementacaoAtiva = janelaSuplementacao.fim > agora;

    return {
      ativa: hidratacaoAtiva || suplementacaoAtiva,
      ateFormatado: suplementacaoAtiva
        ? janelaSuplementacao.fimFormatado
        : janelaHidratacao.fimFormatado,
      hidratacaoAtiva,
      fimHidratacao: janelaHidratacao.fimFormatado,
      suplementacaoAtiva,
      fimSuplementacao: janelaSuplementacao.fimFormatado,
    };
  }

  // SD08: aplicarRegraBloqueio()
  static aplicarRegraBloqueio(usuarioId, agora = new Date()) {
    const janelaStatus = this.verificarJanelaBloqueioAtiva(usuarioId, agora);
    const pendentes = E_Suplemento.consultarHorariosPendentes(usuarioId);

    pendentes.forEach((sup) => {
      if (janelaStatus.suplementacaoAtiva) {
        sup.atualizarStatusNotificacao(
          'BLOQUEADO',
          `RF09: Bloqueado durante janela de 2h pós-refeição até ${janelaStatus.fimSuplementacao}.`
        );
      } else if (
        sup.status === 'BLOQUEADO' &&
        (sup.motivoBloqueio.startsWith('RN03') || sup.motivoBloqueio.startsWith('RF09'))
      ) {
        sup.atualizarStatusNotificacao('PENDENTE', '');
      }
    });

    return E_Suplemento.consultarSuplementosExistentes(usuarioId);
  }
}