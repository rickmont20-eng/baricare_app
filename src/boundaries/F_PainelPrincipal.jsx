import React from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import { F_Hidratacao } from './F_Hidratacao';
import { F_GestaoSuplemento } from './F_GestaoSuplemento';

export function F_PainelPrincipal({
  perfil,
  janelaBloqueio,
  onSalvarGole,
  onSalvarSuplemento,
  onAlternarSuplemento,
}) {
  const {
    usuario,
    diasPosOp,
    faseDieta,
    metaHidratacaoMl,
    doseGoleSugeridaMl,
    exibirCardAnticoncepcional,
    adaptacoesClinicas,
    totalHidratacaoHojeMl,
    restanteMl,
    percentualHidratacao,
    suplementos,
  } = perfil;

  const iniciais = usuario.nome
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const horaAtual = new Date().getHours();
  const saudacao =
    horaAtual < 12 ? 'Bom dia' : horaAtual < 18 ? 'Boa tarde' : 'Boa noite';

  return (
    <div className="screen-stack">
      <div className="greeting-row">
        <div>
          <span className="greeting-date">
            {new Date().toLocaleDateString('pt-BR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </span>
          <h2 className="greeting-title">
            {saudacao}, {usuario.nome.split(' ')[0]}
          </h2>
        </div>
        <div className="avatar-circle">{iniciais || 'BC'}</div>
      </div>

      <div className="phase-card">
        <div className="phase-top-row">
          <span className="phase-badge">{faseDieta.codigo}</span>
          <span className="phase-day">Dia {diasPosOp + 1}</span>
        </div>

        <h3 className="phase-title">{faseDieta.nome}</h3>
        <p className="phase-desc">{faseDieta.resumo}</p>

        <div className="phase-progress-track">
          <div
            className="phase-progress-fill"
            style={{
              width: `${Math.min(100, Math.max(15, percentualHidratacao))}%`,
            }}
          />
        </div>

        <span className="phase-footer-note">
          {faseDieta.faltamDias > 0
            ? `Faltam ${faseDieta.faltamDias} dias para a próxima avaliação de fase`
            : 'Protocolo em fase de adaptação'}
        </span>
      </div>

      <F_Hidratacao
        totalHidratacaoHojeMl={totalHidratacaoHojeMl}
        metaHidratacaoMl={metaHidratacaoMl}
        restanteMl={restanteMl}
        percentualHidratacao={percentualHidratacao}
        doseGoleSugeridaMl={doseGoleSugeridaMl}
        sexoBiologico={usuario.sexoBiologico}
        onSalvarGole={onSalvarGole}
      />

      {exibirCardAnticoncepcional && (
        <div className="edu-card">
          <div className="edu-card-header">
            <ShieldAlert size={18} color="#1d6f8a" />
            <span>Atenção: Anticoncepcionais e Gravidez Precoce</span>
          </div>
          <p className="edu-card-text">
            Após cirurgia bariátrica, a absorção de anticoncepcionais orais pode
            ser reduzida. Recomenda-se evitar gestação nos primeiros 12 a 18
            meses e alinhar métodos contraceptivos com seu médico.
          </p>
        </div>
      )}

      {adaptacoesClinicas?.length > 0 && (
        <div className="mp-card">
          <h3 className="mp-card-title" style={{ marginBottom: '8px' }}>
            Adaptações do seu perfil
          </h3>
          <ul className="adapt-list">
            {adaptacoesClinicas.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      <div
        className={`status-banner ${
          janelaBloqueio?.ativa ? 'status-banner-warn' : 'status-banner-ok'
        }`}
      >
        <CheckCircle2
          size={18}
          color={janelaBloqueio?.ativa ? '#b45309' : '#15803d'}
        />
        <div>
          <strong className="status-banner-title">
            {janelaBloqueio?.ativa
              ? `Janela de bloqueio ativa até ${janelaBloqueio.ateFormatado} (RN03)`
              : 'Suplementação liberada fora da janela pós-refeição'}
          </strong>
          <p className="status-banner-sub">
            Respeite o intervalo em relação às refeições e ao cálcio/ferro.
          </p>
        </div>
      </div>

      <F_GestaoSuplemento
        suplementos={suplementos}
        onSalvarSuplemento={onSalvarSuplemento}
        onAlternarStatus={onAlternarSuplemento}
      />
    </div>
  );
}