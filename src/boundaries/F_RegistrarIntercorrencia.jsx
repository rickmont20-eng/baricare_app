import React, { useState } from 'react';
import { Activity } from 'lucide-react';

export function F_RegistrarIntercorrencia({ intercorrencias, onSalvarIntercorrencia }) {
  const [tipologia, setTipologia] = useState('Náusea leve');
  const [observacao, setObservacao] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onSalvarIntercorrencia(
      tipologia,
      observacao.trim() || 'Registrado no acompanhamento pós-operatório'
    );
    setObservacao('');
  }

  return (
    <form onSubmit={handleSubmit} className="mp-card form-stack">
      <div className="hydration-title-wrap">
        <Activity size={17} color="#1d6f8a" />
        <h3 className="mp-card-title">Intercorrências e sintomas</h3>
      </div>

      <select
        value={tipologia}
        onChange={(e) => setTipologia(e.target.value)}
        className="mp-input"
      >
        <option value="Náusea leve">Náusea leve</option>
        <option value="Desconforto pós-refeição">Desconforto pós-refeição</option>
        <option value="Tontura ou fraqueza">Tontura ou fraqueza</option>
        <option value="Constipação">Constipação</option>
        <option value="Outro sintoma">Outro sintoma</option>
      </select>

      <input
        type="text"
        placeholder="Descreva brevemente o ocorrido..."
        value={observacao}
        onChange={(e) => setObservacao(e.target.value)}
        className="mp-input"
      />

      <button type="submit" className="mp-btn-secondary">
        Salvar intercorrência
      </button>

      {intercorrencias.length > 0 && (
        <div className="history-list" style={{ marginTop: '6px' }}>
          {intercorrencias.map((item) => (
            <div key={item.id} className="history-row">
              <div>
                <strong>{item.tipologia}</strong>
                <p className="muted-caption">{item.observacao}</p>
              </div>
              <span className="muted-caption">{item.dataRegistro}</span>
            </div>
          ))}
        </div>
      )}
    </form>
  );
}