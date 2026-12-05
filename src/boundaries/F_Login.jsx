import React, { useState } from 'react';
import { Activity } from 'lucide-react';

export function F_Login({ onAutenticar, onIrParaCadastro, erroMsg }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    onAutenticar(email, senha);
  }

  return (
    <div className="onboarding-wrap">
      <div className="brand-badge">
        <Activity size={20} color="#ffffff" />
      </div>

      <h1 className="onboarding-title">Entrar no BariCare</h1>
      <p className="onboarding-subtitle">
        Acesse seu protocolo pós-operatório, metas de hidratação e suplementação.
      </p>

      <form onSubmit={handleSubmit} className="onboarding-form">
        <div className="field-group">
          <label className="field-label">E-mail</label>
          <input
            type="email"
            required
            placeholder="paciente@email.com"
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
            placeholder="••••••••"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="mp-input"
          />
        </div>

        {erroMsg && <p className="sup-reason">{erroMsg}</p>}

        <button type="submit" className="mp-btn-primary">
          Entrar
        </button>
      </form>

      <button
        type="button"
        onClick={onIrParaCadastro}
        className="mp-btn-ghost"
      >
        Ainda não tem conta? Cadastrar paciente
      </button>
    </div>
  );
}