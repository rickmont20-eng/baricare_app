import React, { useState } from 'react';
import { CheckCircle2, Clock, Lock, PlusCircle } from 'lucide-react';

export function F_GestaoSuplemento({
  suplementos,
  janelaBloqueio,
  onSalvarSuplemento,
  onAlternarStatus,
}) {
  const [nome, setNome] = useState('');
  const [nutriente, setNutriente] = useState('CALCIO');
  const [horarioAgendado, setHorarioAgendado] = useState('14:30');

  const janelaSupAtiva = Boolean(janelaBloqueio?.suplementacaoAtiva);
  const fimSup = janelaBloqueio?.fimSuplementacao || janelaBloqueio?.ateFormatado;

  function handleSubmit(e) {
    e.preventDefault();
    if (!nome.trim()) return;
    onSalvarSuplemento({
      nome: nome.trim(),
      nutriente,
      horarioAgendado,
    });
    setNome('');
  }

  return (
    <div className="screen-stack">
      {janelaSupAtiva && fimSup && (
        <div className="status-banner status-banner-warn">
          <Clock size={18} color="#b45309" />
          <div>
            <strong className="status-banner-title">
              Janela de bloqueio pós-refeição (2h) até {fimSup} (RF09)
            </strong>
            <p className="status-banner-sub">
              Suplementos pendentes nesse intervalo são bloqueados ou reagendados automaticamente.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mp-card form-stack">
        <div className="hydration-title-wrap">
          <PlusCircle size={17} color="#1d6f8a" />
          <h3 className="mp-card-title">Agendar suplemento (RN15)</h3>
        </div>

        <input
          type="text"
          required
          placeholder="Ex.: Citrato de Cálcio"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          className="mp-input"
        />

        <div className="two-cols">
          <select
            value={nutriente}
            onChange={(e) => setNutriente(e.target.value)}
            className="mp-input"
          >
            <option value="CALCIO">Cálcio</option>
            <option value="FERRO">Ferro</option>
            <option value="MULTIVITAMINICO">Multivitamínico</option>
            <option value="VITAMINA_B12">Vitamina B12</option>
          </select>

          <input
            type="time"
            value={horarioAgendado}
            onChange={(e) => setHorarioAgendado(e.target.value)}
            className="mp-input"
          />
        </div>

        <button type="submit" className="mp-btn-secondary">
          Salvar suplemento
        </button>
      </form>

      <div className="mp-card">
        <div className="section-head-row">
          <h3 className="mp-card-title">Suplementos do dia</h3>
          <span className="muted-caption">Toque para alternar</span>
        </div>

        <div className="sup-list">
          {suplementos.map((sup) => {
            const bloqueado = sup.status === 'BLOQUEADO';
            const tomado = sup.status === 'TOMADO';

            return (
              <div
                key={sup.id}
                className={`sup-item ${
                  bloqueado ? 'sup-blocked' : tomado ? 'sup-taken' : ''
                }`}
              >
                <div className="sup-top">
                  <div>
                    <span className="sup-time">{sup.horarioAgendado}</span>
                    <strong className="sup-name">{sup.nome}</strong>
                    <span className="sup-nutrient">{sup.nutriente}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAlternarStatus(sup.id)}
                    className={`sup-action-btn ${
                      tomado
                        ? 'btn-taken'
                        : bloqueado
                        ? 'btn-blocked'
                        : 'btn-pending'
                    }`}
                  >
                    {tomado ? (
                      <>
                        <CheckCircle2 size={14} />
                        Tomado
                      </>
                    ) : bloqueado ? (
                      <>
                        <Lock size={14} />
                        Bloqueado
                      </>
                    ) : (
                      'Marcar'
                    )}
                  </button>
                </div>

                {sup.motivoBloqueio && !tomado && (
                  <p className="sup-reason">{sup.motivoBloqueio}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}