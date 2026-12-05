import React, { useEffect, useState } from 'react';
import { CalendarCheck, Utensils, TrendingDown, User } from 'lucide-react';
import { bancoDados } from './database/BancoDadosSQLite';
import { C_Login } from './controls/C_Login';
import { C_CadastrarUsuario } from './controls/C_CadastrarUsuario';
import { C_BloqueioNotificacao } from './controls/C_BloqueioNotificacao';
import { C_Hidratacao } from './controls/C_Hidratacao';
import { C_Incompatibilidade } from './controls/C_Incompatibilidade';
import { C_EvolucaoPeso } from './controls/C_EvolucaoPeso';
import { C_GestaoSintoma } from './controls/C_GestaoSintoma';
import { C_Usuario } from './controls/C_Usuario';
import { F_Login } from './boundaries/F_Login';
import { F_CadastroUsuario } from './boundaries/F_CadastroUsuario';
import { F_PainelPrincipal } from './boundaries/F_PainelPrincipal';
import { F_RegistrarRefeicao } from './boundaries/F_RegistrarRefeicao';
import { F_RegistrarPeso } from './boundaries/F_RegistrarPeso';
import { F_RegistrarIntercorrencia } from './boundaries/F_RegistrarIntercorrencia';
import { F_NotificadorLocal } from './boundaries/F_NotificadorLocal';

const SESSION_KEY = 'baricare_sessao_usuario_id';

export default function App() {
  const [dbPronto, setDbPronto] = useState(false);
  const [erroDb, setErroDb] = useState('');
  const [usuarioId, setUsuarioId] = useState(() => {
    const salvo = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
    return salvo ? Number(salvo) : null;
  });
  const [telaAuth, setTelaAuth] = useState('cadastro');
  const [abaAtiva, setAbaAtiva] = useState('hoje');
  const [perfil, setPerfil] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [erroAuth, setErroAuth] = useState('');

  // RNF03: Tipografia expansível e alto contraste
  const [fonteAmpliada, setFonteAmpliada] = useState(false);
  const [altoContraste, setAltoContraste] = useState(false);
  
  // Reavaliação periódica da janela de bloqueio
  const [, setTickRelogio] = useState(0);

  useEffect(() => {
    if (!usuarioId) return;
    const timer = setInterval(() => {
      setTickRelogio((t) => t + 1);
    }, 30000);
    return () => clearInterval(timer);
  }, [usuarioId]);

  useEffect(() => {
    bancoDados
      .inicializar()
      .then(() => setDbPronto(true))
      .catch((err) => {
        console.error(err);
        setErroDb(err?.message || 'Falha ao iniciar o banco SQLite.');
      });
  }, []);

  function definirSessaoUsuario(id) {
    setUsuarioId(id);
    if (id) {
      localStorage.setItem(SESSION_KEY, String(id));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }

  function atualizarPerfil(id = usuarioId) {
    if (!id) {
      setPerfil(null);
      return;
    }
    const dadosPerfil = C_Usuario.carregarDadosPerfil(id);
    if (!dadosPerfil) {
      definirSessaoUsuario(null);
      setPerfil(null);
      return;
    }
    setPerfil(dadosPerfil);
  }

  useEffect(() => {
    if (dbPronto && usuarioId) {
      atualizarPerfil(usuarioId);
    }
  }, [dbPronto, usuarioId]);

  function mostrarFeedback(msg) {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((atual) => (atual === msg ? '' : atual));
    }, 4500);
  }

  function handleAutenticar(email, senha) {
    const res = C_Login.autenticar(email, senha);
    if (!res.autenticado) {
      setErroAuth(res.motivo);
      return;
    }
    setErroAuth('');
    definirSessaoUsuario(res.usuario.id);
    setAbaAtiva('hoje');
    mostrarFeedback(`Bem-vindo(a), ${res.usuario.nome}!`);
  }

  function handleSalvarCadastro(dadosForm) {
    const res = C_CadastrarUsuario.cadastrarNovoUsuario(dadosForm);
    if (!res.sucesso) {
      setErroAuth(res.mensagem);
      return;
    }
    setErroAuth('');
    definirSessaoUsuario(res.usuario.id);
    setAbaAtiva('hoje');
    mostrarFeedback(res.mensagem);
  }

  function handleSalvarRefeicao(dadosRef) {
    const res = C_BloqueioNotificacao.registrarRefeicao(usuarioId, dadosRef);
    atualizarPerfil(usuarioId);
    mostrarFeedback(
      `Refeição salva. Janela de bloqueio até ${res.janelaBloqueio.fimFormatado}.`
    );
  }

  function handleSalvarGole(volumeMl) {
    const res = C_Hidratacao.persistirHidratacao(usuarioId, volumeMl);
    atualizarPerfil(usuarioId);
    mostrarFeedback(
      `+${volumeMl} ml salvos. Total de hoje: ${res.totalMLAcumulado} ml.`
    );
  }

  function handleSalvarSuplemento(dadosSup) {
    const res = C_Incompatibilidade.verificarIncompatibilidade(
      usuarioId,
      dadosSup
    );
    atualizarPerfil(usuarioId);
    mostrarFeedback(
      res.conflito
        ? res.mensagem
        : `Suplemento "${dadosSup.nome}" salvo para ${dadosSup.horarioAgendado}.`
    );
  }

  function handleAlternarSuplemento(idSuplemento) {
    C_Usuario.alternarStatusSuplemento(usuarioId, idSuplemento);
    atualizarPerfil(usuarioId);
  }

  function handleSalvarPeso(pesoKg, data) {
    C_EvolucaoPeso.registrarPeso(usuarioId, pesoKg, data);
    atualizarPerfil(usuarioId);
    mostrarFeedback(`Peso de ${pesoKg} kg salvo no histórico.`);
  }

  function handleSalvarIntercorrencia(tipologia, observacao) {
    C_GestaoSintoma.registrarIntercorrencia(usuarioId, tipologia, observacao);
    atualizarPerfil(usuarioId);
    mostrarFeedback(`Intercorrência "${tipologia}" registrada.`);
  }

  const classesShell = [
    'mp-shell',
    altoContraste ? 'high-contrast' : '',
    fonteAmpliada ? 'large-text' : '',
  ]
    .filter(Boolean)
    .join(' ');

  if (!dbPronto) {
    return (
      <div className={classesShell}>
        <main className="mp-main">
          <p className="muted-caption">
            {erroDb
              ? `Erro no banco SQLite: ${erroDb}`
              : 'Inicializando banco SQLite local...'}
          </p>
        </main>
      </div>
    );
  }

  const janelaBloqueio = usuarioId
    ? C_BloqueioNotificacao.verificarJanelaBloqueioAtiva(usuarioId)
    : { ativa: false, ateFormatado: null };

  return (
    <div className={classesShell}>
      {feedback && <div className="toast-banner">{feedback}</div>}

      {/* RNF03: Controles de tipografia expansível e alto contraste */}
      <div className="a11y-bar">
        <button
          type="button"
          onClick={() => setFonteAmpliada((v) => !v)}
          className="a11y-btn"
        >
          {fonteAmpliada ? 'A- Texto normal' : 'A+ Ampliar texto'}
        </button>

        <button
          type="button"
          onClick={() => setAltoContraste((v) => !v)}
          className="a11y-btn"
        >
          {altoContraste ? 'Contraste padrão' : 'Alto contraste'}
        </button>
      </div>

      {usuarioId && (
        <F_NotificadorLocal
          janelaBloqueio={janelaBloqueio}
          suplementos={perfil?.suplementos || []}
          intervaloAguaMin={15}
          doseGoleSugeridaMl={perfil?.doseGoleSugeridaMl || 50}
        />
      )}

      <main className="mp-main">
        {!usuarioId || !perfil ? (
          telaAuth === 'login' ? (
            <F_Login
              onAutenticar={handleAutenticar}
              onIrParaCadastro={() => {
                setErroAuth('');
                setTelaAuth('cadastro');
              }}
              erroMsg={erroAuth}
            />
          ) : (
            <F_CadastroUsuario
              onSalvarCadastro={handleSalvarCadastro}
              onVoltarLogin={() => {
                setErroAuth('');
                setTelaAuth('login');
              }}
              avisoMsg={erroAuth}
            />
          )
        ) : (
          <>
            {abaAtiva === 'hoje' && (
              <F_PainelPrincipal
                perfil={perfil}
                janelaBloqueio={janelaBloqueio}
                onSalvarGole={handleSalvarGole}
                onSalvarSuplemento={handleSalvarSuplemento}
                onAlternarSuplemento={handleAlternarSuplemento}
              />
            )}

            {abaAtiva === 'refeicoes' && (
              <F_RegistrarRefeicao
                refeicoes={perfil.refeicoes}
                onSalvarRefeicao={handleSalvarRefeicao}
              />
            )}

            {abaAtiva === 'peso' && (
              <F_RegistrarPeso
                pesoAtualKg={perfil.usuario.pesoAtualKg}
                historicoPeso={perfil.historicoPeso}
                eliminadoKg={perfil.eliminadoKg}
                onSalvarPeso={handleSalvarPeso}
              />
            )}

            {abaAtiva === 'perfil' && (
              <div className="screen-stack">
                <div className="mp-card info-rows">
                  <div className="info-row">
                    <span>Paciente</span>
                    <strong>{perfil.usuario.nome}</strong>
                  </div>
                  <div className="info-row">
                    <span>E-mail</span>
                    <strong>{perfil.usuario.email}</strong>
                  </div>
                  <div className="info-row">
                    <span>Idade / Sexo</span>
                    <strong>
                      {perfil.usuario.idade} anos · {perfil.usuario.sexoBiologico}
                    </strong>
                  </div>
                  <div className="info-row">
                    <span>Cirurgia</span>
                    <strong>
                      {perfil.usuario.tipoCirurgia} ({perfil.usuario.dataCirurgia})
                    </strong>
                  </div>
                  <div className="info-row last">
                    <span>Meta hídrica</span>
                    <strong>{perfil.metaHidratacaoMl} ml/dia</strong>
                  </div>
                </div>

                <F_RegistrarIntercorrencia
                  intercorrencias={perfil.intercorrencias}
                  onSalvarIntercorrencia={handleSalvarIntercorrencia}
                />

                <button
                  type="button"
                  onClick={() => {
                    definirSessaoUsuario(null);
                    setPerfil(null);
                    setTelaAuth('login');
                  }}
                  className="mp-btn-outline"
                >
                  Sair da conta
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {usuarioId && (
        <nav className="mp-bottom-nav">
          <button
            type="button"
            onClick={() => setAbaAtiva('hoje')}
            className={`mp-nav-btn ${abaAtiva === 'hoje' ? 'active' : ''}`}
          >
            <CalendarCheck size={19} />
            Hoje
          </button>
          <button
            type="button"
            onClick={() => setAbaAtiva('refeicoes')}
            className={`mp-nav-btn ${abaAtiva === 'refeicoes' ? 'active' : ''}`}
          >
            <Utensils size={19} />
            Refeições
          </button>
          <button
            type="button"
            onClick={() => setAbaAtiva('peso')}
            className={`mp-nav-btn ${abaAtiva === 'peso' ? 'active' : ''}`}
          >
            <TrendingDown size={19} />
            Peso
          </button>
          <button
            type="button"
            onClick={() => setAbaAtiva('perfil')}
            className={`mp-nav-btn ${abaAtiva === 'perfil' ? 'active' : ''}`}
          >
            <User size={19} />
            Perfil
          </button>
        </nav>
      )}
    </div>
  );
}