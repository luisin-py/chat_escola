import React, { useState } from 'react';

interface LoginFormProps {
  onLogin: (email: string) => void;
  isLoading: boolean;
}

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, isLoading }) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Por favor, insira seu email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um email válido');
      return;
    }

    onLogin(email.trim());
  };

  return (
    <div className="login-container">
      <div className="login-content">
        <div className="login-form-section">
          <div className="login-card">
            <div className="login-header">
              <h1>
                <span className="title-pink">IA.</span>
                <span className="title-white">NOVA ARQUITETURA</span>
              </h1>
              <p>Faça login para começar a conversar</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  disabled={isLoading}
                  className="email-input"
                  autoComplete="email"
                />
              </div>

              {error && <div className="error-message">{error}</div>}

              <button
                type="submit"
                disabled={!email.trim() || isLoading}
                className="login-button"
              >
                {isLoading ? 'Entrando...' : 'ENTRAR'}
              </button>
            </form>

            <div className="login-info">
              <p>Seu email será usado para identificar suas mensagens no webhook</p>
            </div>
          </div>
        </div>

        <div className="character-section">
          <div className="character-image">
            <img src="/RE.ARQ-BALAO.png" alt="RE.ARQ" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm; 