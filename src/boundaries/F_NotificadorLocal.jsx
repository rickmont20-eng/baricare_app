import React, { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

function calcularProximoDisparo(horarioStr) {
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
  return alvo;
}

export function F_NotificadorLocal({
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
      const QTD_CICLOS_CONTINUOS = 32; // 32 x 15 min = 8h de assistência contínua

      try {
        const perm = await LocalNotifications.checkPermissions();
        const concedida =
          perm.display === 'granted' ||
          (await LocalNotifications.requestPermissions()).display === 'granted';
        if (!concedida || cancelado) return;

        // 1. Limpa a fila anterior de lembretes de hidratação
        const idsAguaCancelar = Array.from(
          { length: QTD_CICLOS_CONTINUOS },
          (_, i) => ({ id: BASE_ID_AGUA + i + 1 })
        );
        await LocalNotifications.cancel({ notifications: idsAguaCancelar });

        // 2. Limpa notificações anteriores de suplementos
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
        const baseTempoMs = Date.now();
        const passoMs = Number(intervaloAguaMin) * 60 * 1000;

        // 3. Se não houver bloqueio pós-refeição (RN03), agenda fila contínua a cada 15 min
        if (!janelaBloqueio?.ativa) {
          for (let i = 1; i <= QTD_CICLOS_CONTINUOS; i++) {
            const disparoAgua = new Date(baseTempoMs + i * passoMs);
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

        // 4. Agenda notificações de suplementos pendentes e não bloqueados
        suplementos.forEach((sup) => {
          const bloqueado = sup.status === 'BLOQUEADO' || janelaBloqueio?.ativa;
          const tomado = sup.status === 'TOMADO';

          if (!bloqueado && !tomado) {
            const disparoSup = calcularProximoDisparo(sup.horarioAgendado);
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
    janelaBloqueio?.ativa,
    JSON.stringify(suplementos),
    intervaloAguaMin,
    doseGoleSugeridaMl,
  ]);

  return null;
}