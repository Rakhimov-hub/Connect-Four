import React, { useState } from 'react';
import { LogIn, UserPlus, MapPin, Key, User, ShieldAlert, Sparkles } from 'lucide-react';

export default function LoginRegister({ onLoginSuccess }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' or 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [city, setCity] = useState('Алматы');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!username.trim() || !password.trim()) {
      setErrorMsg('Пожалуйста, заполните все обязательные поля.');
      return;
    }

    setLoading(true);
    const endpoint = activeTab === 'login' ? '/api/login' : '/api/register';
    const body = activeTab === 'login' 
      ? { username, password } 
      : { username, password, city };

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Произошла непредвиденная ошибка');
      }

      if (activeTab === 'register') {
        setSuccessMsg('Регистрация успешна! Теперь вы можете авторизоваться.');
        setActiveTab('login');
        setPassword('');
      } else {
        // Login success
        onLoginSuccess(data.user);
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper animate-fade-in">
      <div className="auth-card glass-panel glow-neon-card">
        {/* Header */}
        <div className="auth-header">
          <div className="auth-logo glow-neon">4</div>
          <h2>Connect 4 Arena</h2>
          <p className="auth-subtitle">Авторизуйтесь для сохранения рейтинга и монет в БД XAMPP</p>
        </div>

        {/* Tabs */}
        <div className="auth-tabs">
          <button 
            className={`auth-tab-btn ${activeTab === 'login' ? 'active' : ''}`}
            onClick={() => { setActiveTab('login'); setErrorMsg(''); setSuccessMsg(''); }}
          >
            <LogIn size={16} /> Вход
          </button>
          <button 
            className={`auth-tab-btn ${activeTab === 'register' ? 'active' : ''}`}
            onClick={() => { setActiveTab('register'); setErrorMsg(''); setSuccessMsg(''); }}
          >
            <UserPlus size={16} /> Регистрация
          </button>
        </div>

        {/* Messages */}
        {errorMsg && (
          <div className="auth-alert error-alert animate-fade-in">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="auth-alert success-alert animate-fade-in">
            <Sparkles size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-form-group">
            <label><User size={14} /> Имя пользователя:</label>
            <input 
              type="text" 
              placeholder="Введите никнейм"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))}
              maxLength={16}
              disabled={loading}
              className="auth-input"
            />
          </div>

          <div className="auth-form-group">
            <label><Key size={14} /> Пароль:</label>
            <input 
              type="password" 
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="auth-input"
            />
          </div>

          {activeTab === 'register' && (
            <div className="auth-form-group animate-fade-in">
              <label><MapPin size={14} /> Ваш город:</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={loading}
                className="auth-select"
              >
                <option value="Алматы">Алматы</option>
                <option value="Астана">Астана</option>
                <option value="Шымкент">Шымкент</option>
                <option value="Караганда">Караганда</option>
                <option value="Токио">Токио</option>
                <option value="Нью-Йорк">Нью-Йорк</option>
                <option value="Лондон">Лондон</option>
              </select>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary auth-submit-btn">
            {loading ? 'Обработка...' : activeTab === 'login' ? 'Войти в игру' : 'Зарегистрироваться'}
          </button>
        </form>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .auth-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 80vh;
          padding: 20px;
        }

        .auth-card {
          width: 100%;
          max-width: 420px;
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .auth-header {
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .auth-logo {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, hsl(var(--accent-neon)), hsl(280 85% 55%));
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.6rem;
          color: white;
          margin-bottom: 8px;
        }

        .auth-card h2 {
          margin: 0;
          font-size: 1.5rem;
          background: linear-gradient(to right, #fff, #b19ffb);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .auth-subtitle {
          font-size: 0.8rem;
          color: hsl(var(--text-muted));
          line-height: 1.5;
          margin: 0;
        }

        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 8px;
          padding: 4px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .auth-tab-btn {
          background: transparent;
          border: none;
          color: hsl(var(--text-secondary));
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Outfit', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: all 0.2s;
        }

        .auth-tab-btn.active {
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .auth-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.85rem;
          line-height: 1.4;
        }

        .error-alert {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
        }

        .success-alert {
          background: rgba(34, 197, 94, 0.1);
          border: 1px solid rgba(34, 197, 94, 0.3);
          color: #86efac;
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .auth-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .auth-form-group label {
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .auth-input {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: white;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.95rem;
          outline: none;
          font-family: inherit;
        }

        .auth-input:focus {
          border-color: hsl(var(--accent-neon));
        }

        .auth-select {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: white;
          padding: 10px 14px;
          border-radius: 8px;
          font-size: 0.95rem;
          outline: none;
          font-family: inherit;
          cursor: pointer;
        }

        .auth-select option {
          background: hsl(var(--bg-deep));
          color: white;
        }

        .auth-submit-btn {
          width: 100%;
          justify-content: center;
          padding: 12px;
          margin-top: 8px;
        }
      `}} />
    </div>
  );
}
