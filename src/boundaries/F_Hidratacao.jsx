import React from 'react';
import { Droplets, Plus } from 'lucide-react';

export function F_Hidratacao({
  totalHidratacaoHojeMl,
  metaHidratacaoMl,
  restanteMl,
  percentualHidratacao,
  doseGoleSugeridaMl,
  sexoBiologico,
  onSalvarGole,
}) {
  const raio = 42;
  const circunferencia = 2 * Math.PI * raio;
  const deslocamento =
    circunferencia - (percentualHidratacao / 100) * circunferencia;

  return (
    <div className="mp-card">
      <div className="hydration-header">
        <div className="hydration-title-wrap">
          <Droplets size={18} color="#1d6f8a" />
          <h3 className="mp-card-title">Hidratação de hoje</h3>
        </div>
        <span className="hydration-pill">
          {sexoBiologico === 'MASCULINO' ? 'Fator 1,1x' : 'Protocolo base'}
        </span>
      </div>

      <div className="hydration-body">
        <div className="ring-wrapper">
          <svg width="104" height="104" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r={raio}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="9"
            />
            <circle
              cx="52"
              cy="52"
              r={raio}
              fill="none"
              stroke="#1d6f8a"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circunferencia}
              strokeDashoffset={deslocamento}
              transform="rotate(-90 52 52)"
            />
          </svg>
          <div className="ring-center-text">
            <strong>{totalHidratacaoHojeMl}</strong>
            <span>ml</span>
            <small>meta {metaHidratacaoMl} ml</small>
          </div>
        </div>

        <div className="hydration-side">
          <p className="hydration-copy">
            Faltam <strong>{restanteMl} ml</strong> hoje. Goles pequenos e
            espaçados.
          </p>
          <button
            type="button"
            onClick={() => onSalvarGole(doseGoleSugeridaMl)}
            className="mp-btn-small"
          >
            <Plus size={15} />
            Gole de {doseGoleSugeridaMl} ml
          </button>
        </div>
      </div>
    </div>
  );
}