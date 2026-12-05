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

export class C_Incompatibilidade {
  // SD05: verificarIncompatibilidade(string, time)
  static verificarIncompatibilidade(usuarioId, { nome, nutriente, horarioAgendado }) {
    const existentes = E_Suplemento.consultarSuplementosExistentes(usuarioId);
    const novoMin = horaParaMinutos(horarioAgendado);
    let conflito = false;
    let sugestaoHorario = horarioAgendado;
    let mensagem = '';

    if (
      (nutriente === 'CALCIO' || nutriente === 'FERRO') &&
      novoMin !== null
    ) {
      const alvoConflito = nutriente === 'CALCIO' ? 'FERRO' : 'CALCIO';
      for (const sup of existentes) {
        if (sup.nutriente === alvoConflito) {
          const outroMin = horaParaMinutos(sup.horarioAgendado);
          if (outroMin !== null && Math.abs(novoMin - outroMin) < 120) {
            conflito = true;
            sugestaoHorario = minutosParaHora(outroMin + 120);
            mensagem = `RN15: ${nutriente} e ${alvoConflito} ("${sup.nome}" às ${sup.horarioAgendado}) exigem mínimo de 2h de intervalo. Sugestão: ${sugestaoHorario}.`;
            break;
          }
        }
      }
    }

    const novoSuplemento = new E_Suplemento({
      usuarioId,
      nome,
      nutriente,
      horarioAgendado,
      status: conflito ? 'BLOQUEADO' : 'PENDENTE',
      motivoBloqueio: conflito ? mensagem : '',
    });

    novoSuplemento.salvar();

    if (conflito && sugestaoHorario !== horarioAgendado) {
      novoSuplemento.reagendarAlerta(sugestaoHorario, mensagem);
    }

    return {
      suplemento: novoSuplemento,
      conflito,
      sugestaoHorario,
      mensagem,
    };
  }
}