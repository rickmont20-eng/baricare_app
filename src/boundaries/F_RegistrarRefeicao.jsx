import React, { useState } from 'react';
import { Clock, Info } from 'lucide-react';

const TIPOS = ['Café da manhã', 'Lanche', 'Almoço', 'Jantar'];

export function F_RegistrarRefeicao({ refeicoes, onSalvarRefeicao }) {
  const horaAgora = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const [horario, setHorario] = useState(horaAgora);
  const [tipologia, setTipologia] = useState('Lanche');
  const [observacao, setObservacao] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSalvarRefeicao({
      horario,
      tipologia,
      observacao: observacao.trim() || '120 ml de caldo coado em 20 min',
    });
    setObservacao('');
  }

  return (
    <div className="screen-stack">
      <div className="page-top-head">
        <h2 className="page-main-title">Registrar refeição</h2>
        <p className="page-subtitle">
          O horário da refeição ativa a janela de bloqueio pós-refeição (RN03).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mp-card form-stack">
        <div className="field-group">
          <label className="field-label">Horário</label>
          <div className="time-input-wrap">
            <input
              type="time"
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="mp-input"
            />
            <Clock size={16} color="#475569" />
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">Tipo de refeição</label>
          <div className="meal-grid">
            {TIPOS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTipologia(t)}
                className={`meal-chip ${tipologia === t ? 'active' : ''}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">Observação / O que você comeu?</label>
          <textarea
            rows={3}
            placeholder="ex.: 120 ml de caldo de legumes coado"
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            className="mp-textarea"
          />
        </div>

        <div className="info-callout">
          <Info size={16} color="#1d6f8a" />
          <span>
            Ao salvar, C-BloqueioNotificacao calcula a janela de 30 min e
            reagenda/bloqueia alertas de suplementos próximos.
          </span>
        </div>

        <button type="submit" className="mp-btn-primary">
          Salvar refeição
        </button>
      </form>

      {refeicoes.length > 0 && (
        <div className="mp-card">
          <h3 className="mp-card-title" style={{ marginBottom: '10px' }}>
            Refeições registradas
          </h3>
          <div className="history-list">
            {refeicoes.map((r) => (
              <div key={r.id} className="history-row">
                <div>
                  <strong>{r.tipologia}</strong>
                  <p className="muted-caption">{r.observacao}</p>
                </div>
                <span className="pill-tag">{r.horario}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}