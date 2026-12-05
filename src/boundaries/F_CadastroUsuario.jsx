import React, { useState } from 'react';
import { Activity, Calendar } from 'lucide-react';

const COMORBIDADES = ['Diabetes', 'Hipertensão', 'Anemia', 'Hipotireoidismo'];

export function F_CadastroUsuario({ onSalvarCadastro, onVoltarLogin, avisoMsg }) {
  const hojeIso = new Date().toISOString().split('T')[0];

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [idade, setIdade] = useState('');
  const [sexoBiologico, setSexoBiologico] = useState('FEMININO');
  const [alturaCm, setAlturaCm] = useState('');
  const [pesoInicialKg, setPesoInicialKg] = useState('');
  const [tipoCirurgia, setTipoCirurgia] = useState('SLEEVE');
  const [comorbidades, setComorbidades] = useState([]);
  const [dataCirurgia, setDataCirurgia] = useState(hojeIso);

  function toggleComorbidade(item) {
    setComorbidades((prev) =>
      prev.includes(item) ? prev.filter((c) => c !== item) : [...prev, item]
    );
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSalvarCadastro({
      nome: nome.trim(),
      email: email.trim(),
      senha: senha || '123456',
      idade: idade || 35,
      sexoBiologico,
      alturaCm: alturaCm || 165,
      pesoInicialKg: Number(pesoInicialKg),
      tipoCirurgia,
      comorbidades,
      dataCirurgia,
    });
  }

  return (
    <div className="onboarding-wrap">
      <div className="brand-badge">
        <Activity size={20} color="#ffffff" />
      </div>

      <h1 className="onboarding-title">Cadastro de Paciente</h1>
      <p className="onboarding-subtitle">
        Preencha seus dados clínicos para montar seu acompanhamento pós-operatório.
      </p>

      <form onSubmit={handleSubmit} className="onboarding-form">
        <div className="field-group">
          <label className="field-label">Nome completo</label>
          <input
            type="text"
            required
            placeholder="Maria Fernandes"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="mp-input"
          />
        </div>

        <div className="two-cols">
          <div className="field-group">
            <label className="field-label">E-mail</label>
            <input
              type="email"
              required
              placeholder="maria@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mp-input"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Senha</label>
            <input
              type="password"
              required
              placeholder="123456"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="mp-input"
            />
          </div>
        </div>

        <div className="two-cols">
          <div className="field-group">
            <label className="field-label">Idade</label>
            <input
              type="number"
              min="12"
              max="110"
              required
              placeholder="34"
              value={idade}
              onChange={(e) => setIdade(e.target.value)}
              className="mp-input"
            />
          </div>

          <div className="field-group">
            <label className="field-label">Sexo biológico</label>
            <select
              value={sexoBiologico}
              onChange={(e) => setSexoBiologico(e.target.value)}
              className="mp-input"
            >
              <option value="FEMININO">Feminino</option>
              <option value="MASCULINO">Masculino</option>
            </select>
          </div>
        </div>

        <div className="two-cols">
          <div className="field-group">
            <label className="field-label">Altura</label>
            <div className="unit-input-box">
              <input
                type="number"
                min="120"
                max="230"
                required
                placeholder="165"
                value={alturaCm}
                onChange={(e) => setAlturaCm(e.target.value)}
                className="unit-input"
              />
              <span className="unit-suffix">cm</span>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Peso inicial</label>
            <div className="unit-input-box">
              <input
                type="number"
                step="0.1"
                min="30"
                max="350"
                required
                placeholder="118"
                value={pesoInicialKg}
                onChange={(e) => setPesoInicialKg(e.target.value)}
                className="unit-input"
              />
              <span className="unit-suffix">kg</span>
            </div>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">Tipo de cirurgia</label>
          <div className="meal-grid">
            <button
              type="button"
              onClick={() => setTipoCirurgia('SLEEVE')}
              className={`meal-chip ${tipoCirurgia === 'SLEEVE' ? 'active' : ''}`}
            >
              Sleeve Gástrico
            </button>
            <button
              type="button"
              onClick={() => setTipoCirurgia('BYPASS')}
              className={`meal-chip ${tipoCirurgia === 'BYPASS' ? 'active' : ''}`}
            >
              Bypass Gástrico
            </button>
          </div>
        </div>

        <div className="field-group">
          <label className="field-label">Comorbidades</label>
          <div className="meal-grid">
            {COMORBIDADES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleComorbidade(item)}
                className={`meal-chip ${
                  comorbidades.includes(item) ? 'active' : ''
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="surgery-box">
          <div className="surgery-box-header">
            <Calendar size={15} color="#1d6f8a" />
            <span>DATA DA CIRURGIA BARIÁTRICA</span>
          </div>
          <input
            type="date"
            required
            value={dataCirurgia}
            onChange={(e) => setDataCirurgia(e.target.value)}
            className="mp-input mp-date-input"
          />
        </div>

        {avisoMsg && <p className="sup-reason">{avisoMsg}</p>}

        <button type="submit" className="mp-btn-primary">
          Salvar cadastro
        </button>
      </form>

      <button type="button" onClick={onVoltarLogin} className="mp-btn-ghost">
        Já possui cadastro? Fazer login
      </button>
    </div>
  );
}