import React, { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { C_BloqueioNotificacao } from '../controls/C_BloqueioNotificacao';

function calcularProximoDisparo(horarioStr, fimBloqueioSuplementoMs = null) {
  if (!horarioStr || !horarioStr.includes(':')) return null;
  const [h, m] = horarioStr.split(':').map(Number);
  const agora = new Date();
  const alvo = new Date(
    agora.getFullYear(),
    agora.getMonth(),
    agora.getDate(),
    h,
    m,
    0,
    0
  );

  if (alvo.getTime() <= agora.getTime()) {
    alvo.setDate(alvo.getDate() + 1);
  }

  // RF09: se o disparo cair dentro da janela de 2h pós-refeição, aguarda o término da janela
  if (fimBloqueioSuplementoMs && alvo.getTime() < fimBloqueioSuplementoMs) {
    return new Date(fimBloqueioSuplementoMs);
  }

  return alvo;
}

export function F_NotificadorLocal({
  usuarioId,
  janelaBloqueio,
  suplementos = [],
  intervaloAguaMin = 15,
  doseGoleSugeridaMl = 50,
}) {
  useEffect(() => {
    let cancelado = false;

    async function sincronizarNotificacoes() {
      if (!Capacitor.isNativePlatform()) return;

      const BASE_ID_AGUA = 2000;
      const QTD_CICLOS_CONTINUOS = 32;

      try {
        const perm = await LocalNotifications.checkPermissions();
        const concedida =
          perm.display === 'granted' ||
          (await LocalNotifications.requestPermissions()).display === 'granted';
        if (!concedida || cancelado) return;

        const statusJanela =
          janelaBloqueio ||
          (usuarioId
            ? C_BloqueioNotificacao.verificarJanelaBloqueioAtiva(usuarioId)
            : { hidratacaoAtiva: false, suplementacaoAtiva: false });

        // 1. Limpa filas anteriores
        const idsAguaCancelar = Array.from(
          { length: QTD_CICLOS_CONTINUOS },
          (_, i) => ({ id: BASE_ID_AGUA + i + 1 })
        );
        await LocalNotifications.cancel({ notifications: idsAguaCancelar });

        const idsSuplementosCancelar = suplementos.map((s) => ({
          id: 3000 + Number(s.id),
        }));
        if (idsSuplementosCancelar.length > 0) {
          await LocalNotifications.cancel({
            notifications: idsSuplementosCancelar,
          });
        }

        if (cancelado) return;

        const notificacoesParaAgendar = [];
        const agoraMs = Date.now();
        const passoMs = Number(intervaloAguaMin) * 60 * 1000;

        // 2. Hidratação: bloqueada apenas por 30 min (RN03)
        if (!statusJanela?.hidratacaoAtiva) {
          for (let i = 1; i <= QTD_CICLOS_CONTINUOS; i++) {
            const disparoAgua = new Date(agoraMs + i * passoMs);
            notificacoesParaAgendar.push({
              id: BASE_ID_AGUA + i,
              title: 'BariCare • Hora de hidratar',
              body:
                i === 1
                  ? `Faça um gole de ${doseGoleSugeridaMl} ml (intervalo de ${intervaloAguaMin} min).`
                  : `Lembrete contínuo: faça um gole de ${doseGoleSugeridaMl} ml para manter sua meta hídrica.`,
              schedule: { at: disparoAgua, exact: true },
              allowWhileIdle: true,
            });
          }
        }

        // 3. Suplementação: bloqueada por 2h / 120 min (RF09)
        const fimBloqueioSupMs =
          statusJanela?.suplementacaoAtiva && statusJanela?.fim
            ? new Date(statusJanela.fim).getTime()
            : null;

        suplementos.forEach((sup) => {
          const tomado = sup.status === 'TOMADO';
          if (!tomado) {
            const disparoSup = calcularProximoDisparo(
              sup.horarioAgendado,
              fimBloqueioSupMs
            );
            if (disparoSup) {
              notificacoesParaAgendar.push({
                id: 3000 + Number(sup.id),
                title: `BariCare • Suplemento (${sup.horarioAgendado})`,
                body: `Hora de tomar: ${sup.nome} (${sup.nutriente}).`,
                schedule: { at: disparoSup, exact: true },
                allowWhileIdle: true,
              });
            }
          }
        });

        if (notificacoesParaAgendar.length > 0 && !cancelado) {
          await LocalNotifications.schedule({
            notifications: notificacoesParaAgendar,
          });
        }
      } catch (err) {
        console.error('Erro ao sincronizar notificações locais:', err);
      }
    }

    sincronizarNotificacoes();

    return () => {
      cancelado = true;
    };
  }, [
    usuarioId,
    janelaBloqueio?.hidratacaoAtiva,
    janelaBloqueio?.suplementacaoAtiva,
    janelaBloqueio?.fim,
    JSON.stringify(suplementos),
    intervaloAguaMin,
    doseGoleSugeridaMl,
  ]);

  return null;
}