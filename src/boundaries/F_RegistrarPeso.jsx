import React, { useState } from 'react';
import { ArrowDown, Plus } from 'lucide-react';

export function F_RegistrarPeso({
  pesoAtualKg,
  historicoPeso,
  eliminadoKg,
  onSalvarPeso,
}) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [pesoKg, setPesoKg] = useState('');
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);

  function handleSubmit(e) {
    e.preventDefault();
    if (Number(pesoKg) > 0) {
      onSalvarPeso(Number(pesoKg), data);
      setPesoKg('');
      setMostrarForm(false);
    }
  }

  const pontos =
    historicoPeso.length > 0
      ? historicoPeso
      : [{ pesoKg, dataRegistro: 'Hoje' }];
  const pesos = pontos.map((p) => Number(p.pesoKg));
  const minPeso = Math.floor(Math.min(...pesos) - 1);
  const maxPeso = Math.ceil(Math.max(...pesos) + 1);
  const faixa = Math.max(1, maxPeso - minPeso);

  const largura = 300;
  const altura = 115;
  const padX = 24;
  const padY = 16;

  const coords = pontos.map((item, idx) => {
    const x =
      pontos.length === 1
        ? largura / 2
        : padX + (idx / (pontos.length - 1)) * (largura - padX * 2);
    const y =
      padY + ((maxPeso - Number(item.pesoKg)) / faixa) * (altura - padY * 2);
    return { x, y, item };
  });

  const linhaPath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linhaPath} L ${coords[coords.length - 1].x.toFixed(1)} ${
          altura - padY
        } L ${coords[0].x.toFixed(1)} ${altura - padY} Z`
      : '';

  return (
    <div className="screen-stack">
      <div className="page-top-head">
        <h2 className="page-main-title">Evolução do peso</h2>
        <p className="page-subtitle">Desde a data da sua cirurgia</p>
      </div>

      <div className="mp-card">
        <div className="weight-top-row">
          <div>
            <span className="muted-caption">Peso atual</span>
            <div className="weight-big">
              {Number(pesoAtualKg).toFixed(1)} <span>kg</span>
            </div>
          </div>

          <span className="delta-pill-green">
            <ArrowDown size={14} />
            {eliminadoKg} kg no total
          </span>
        </div>

        <div className="chart-box">
          <svg width="100%" height={altura} viewBox={`0 0 ${largura} ${altura}`}>
            <line
              x1={padX}
              y1={padY}
              x2={largura - padX}
              y2={padY}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />
            <line
              x1={padX}
              y1={altura - padY}
              x2={largura - padX}
              y2={altura - padY}
              stroke="#e2e8f0"
              strokeDasharray="3 3"
            />
            {areaPath && <path d={areaPath} fill="rgba(29, 111, 138, 0.12)" />}
            {coords.length > 1 && (
              <path
                d={linhaPath}
                fill="none"
                stroke="#1d6f8a"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {coords.map((c, idx) => (
              <circle
                key={idx}
                cx={c.x}
                cy={c.y}
                r="4.5"
                fill={idx === coords.length - 1 ? '#16a34a' : '#1d6f8a'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            ))}
          </svg>
          <div className="chart-axis-labels">
            <span>Cirurgia</span>
            <span>Atual</span>
          </div>
        </div>
      </div>

      {!mostrarForm ? (
        <button
          type="button"
          onClick={() => setMostrarForm(true)}
          className="mp-btn-primary"
        >
          <Plus size={17} />
          Registrar peso de hoje
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="mp-card form-stack">
          <input
            type="number"
            step="0.1"
            min="30"
            max="350"
            required
            placeholder="Ex.: 115.4"
            value={pesoKg}
            onChange={(e) => setPesoKg(e.target.value)}
            className="mp-input"
          />
          <input
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="mp-input"
          />
          <button type="submit" className="mp-btn-small">
            Salvar peso
          </button>
        </form>
      )}

      <div className="mp-card">
        <span className="section-eyebrow">REGISTROS RECENTES</span>
        <div className="history-list" style={{ marginTop: '10px' }}>
          {[...historicoPeso].reverse().map((item, revIdx, arr) => {
            const anterior = arr[revIdx + 1];
            const diff = anterior
              ? (Number(item.pesoKg) - Number(anterior.pesoKg)).toFixed(1)
              : null;

            return (
              <div key={item.id} className="history-row">
                <div>
                  <strong>{Number(item.pesoKg).toFixed(1)} kg</strong>
                  <p className="muted-caption">{item.dataRegistro}</p>
                </div>
                <span
                  className={
                    item.observacao
                      ? 'muted-caption'
                      : diff !== null && Number(diff) <= 0
                      ? 'delta-text-green'
                      : 'muted-caption'
                  }
                >
                  {item.observacao
                    ? item.observacao
                    : diff !== null
                    ? `${Number(diff) > 0 ? `+${diff}` : diff} kg`
                    : 'Inicial'}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}