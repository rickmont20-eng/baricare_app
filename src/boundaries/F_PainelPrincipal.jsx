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

  const bloqueioSupAtivo = Boolean(janelaBloqueio?.suplementacaoAtiva);
  const bloqueioAguaAtivo = Boolean(janelaBloqueio?.hidratacaoAtiva);
  const fimSup = janelaBloqueio?.fimSuplementacao || janelaBloqueio?.ateFormatado;
  const fimAgua = janelaBloqueio?.fimHidratacao;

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
        janelaBloqueio={janelaBloqueio}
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
          bloqueioSupAtivo ? 'status-banner-warn' : 'status-banner-ok'
        }`}
      >
        <CheckCircle2
          size={18}
          color={bloqueioSupAtivo ? '#b45309' : '#15803d'}
        />
        <div>
          <strong className="status-banner-title">
            {bloqueioSupAtivo
              ? `Janela de suplementação bloqueada por 2h até ${fimSup} (RF09)`
              : 'Suplementação liberada fora da janela pós-refeição (2h)'}
          </strong>
          <p className="status-banner-sub">
            {bloqueioAguaAtivo && fimAgua
              ? `Hidratação pausada por 30 min até ${fimAgua} (RN03) • `
              : ''}
            Respeite o intervalo em relação às refeições e ao cálcio/ferro.
          </p>
        </div>
      </div>

      <F_GestaoSuplemento
        suplementos={suplementos}
        janelaBloqueio={janelaBloqueio}
        onSalvarSuplemento={onSalvarSuplemento}
        onAlternarStatus={onAlternarSuplemento}
      />
    </div>
  );
}