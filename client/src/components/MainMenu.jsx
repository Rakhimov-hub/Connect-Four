import React, { useState } from 'react';
import { 
  Play, Bot, Swords, Sparkles, Trophy, ShoppingBag, 
  User, Globe, Timer, ShieldAlert, Zap, Lock
} from 'lucide-react';

export default function MainMenu({
  opponentType, setOpponentType,
  aiDifficulty, setAiDifficulty,
  usePowerups, setUsePowerups,
  blitzTimerVal, setBlitzTimerVal,
  playerProfile, saveProfile,
  connectOnline,
  setGameMode,
  resetGame,
  setViewTab, // 'game', 'leaderboard', 'shop'
  onlineStatus,
  roomId
}) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempProfile, setTempProfile] = useState({ ...playerProfile });
  const [joinRoomCode, setJoinRoomCode] = useState('');
  const [showJoinInput, setShowJoinInput] = useState(false);

  const handleStartGame = () => {
    resetGame(true);
    if (opponentType === 'online') {
      connectOnline('create');
    } else {
      setGameMode('playing');
    }
  };

  const handleJoinGame = (e) => {
    e.preventDefault();
    if (!joinRoomCode.trim()) return;
    connectOnline('join', joinRoomCode);
  };

  const handleSaveProfile = () => {
    saveProfile(tempProfile);
    setIsEditingProfile(false);
  };

  if (onlineStatus === 'waiting') {
    return (
      <div className="menu-container">
        <header className="menu-header">
          <div className="logo-section">
            <div className="logo-mark glow-neon">4</div>
            <div>
              <h1>Connect 4: Blitz & Tactics</h1>
              <p className="subtitle">Следующее поколение легендарной стратегии</p>
            </div>
          </div>
        </header>

        <div className="lobby-waiting-box glass-panel glow-cyan-card animate-fade-in" style={{ padding: 40, textAlign: 'center', maxWidth: 500, margin: '40px auto', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center' }}>
          <div className="lobby-waiting-spinner" style={{ width: 40, height: 40, border: '4px solid rgba(0, 243, 255, 0.1)', borderTopColor: 'hsl(var(--accent-cyan))', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
          <h3>Ожидание соперника...</h3>
          <p style={{ color: 'hsl(var(--text-secondary))', margin: 0 }}>Поделитесь кодом комнаты с вашим другом:</p>
          <div className="lobby-room-code-badge" style={{ background: 'rgba(0, 243, 255, 0.1)', border: '1px solid hsl(var(--accent-cyan))', color: 'white', padding: '12px 24px', borderRadius: 8, fontSize: '1.8rem', fontWeight: 800, letterSpacing: '0.1em' }}>
            {roomId}
          </div>
          <button className="btn-secondary" onClick={() => resetGame(false)}>
            Отмена (Выйти из лобби)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-container">
      {/* Hero Header */}
      <header className="menu-header">
        <div className="logo-section">
          <div className="logo-mark glow-neon">4</div>
          <div>
            <h1>Connect 4: Blitz & Tactics</h1>
            <p className="subtitle">Следующее поколение легендарной стратегии</p>
          </div>
        </div>

        {/* Mini profile header */}
        <div className="mini-profile glass-panel" onClick={() => { setIsEditingProfile(true); setTempProfile({...playerProfile}); }}>
          <div className="avatar-placeholder">
            {(playerProfile?.name || 'И').charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <div className="profile-name">
              {playerProfile?.name || 'Игрок'}
              {playerProfile?.unlockedSkins?.includes('pro_sub') && (
                <span className="badge badge-pro" style={{ marginLeft: 6 }}>Pro</span>
              )}
            </div>
            <div className="profile-sub">{playerProfile?.city || 'Алматы'} • {playerProfile?.mmr ?? 1000} MMR</div>
          </div>
        </div>
      </header>

      {/* Main Layout Grid */}
      <div className="menu-grid">
        {/* Left Column: Mode Selections */}
        <div className="menu-col glass-panel glow-neon-card">
          <h2 className="section-title"><Play size={20} /> Выберите режим игры</h2>
          
          <div className="mode-selection-tabs">
            <button 
              className={`mode-tab ${opponentType === 'ai' ? 'active' : ''}`}
              onClick={() => setOpponentType('ai')}
            >
              <Bot size={18} /> VS AI
            </button>
            <button 
              className={`mode-tab ${opponentType === 'local' ? 'active' : ''}`}
              onClick={() => setOpponentType('local')}
            >
              <Swords size={18} /> Pass & Play
            </button>
            <button 
              className={`mode-tab ${opponentType === 'online' ? 'active' : ''}`}
              onClick={() => setOpponentType('online')}
            >
              <Globe size={18} /> Multiplayer (WS)
            </button>
          </div>

          {opponentType === 'ai' && (
            <div className="option-group sub-option animate-fade-in">
              <label>Сложность ИИ:</label>
              <div className="difficulty-buttons">
                {['easy', 'medium', 'hard'].map((level) => (
                  <button
                    key={level}
                    className={`diff-btn ${aiDifficulty === level ? 'active' : ''}`}
                    onClick={() => setAiDifficulty(level)}
                  >
                    {level === 'easy' && 'Новичок'}
                    {level === 'medium' && 'Мастер'}
                    {level === 'hard' && 'Гроссмейстер (Unbeatable)'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Game Modifiers */}
          <div className="option-group">
            <div className="modifier-toggle glass-panel">
              <div className="modifier-info">
                <div className="modifier-title"><Sparkles size={18} className="text-cyan" /> Режим тактических способностей</div>
                <div className="modifier-desc">Добавляет на поле Бомбы, Щиты и Экстра-ходы.</div>
              </div>
              <button 
                className={`toggle-switch ${usePowerups ? 'active' : ''}`}
                onClick={() => setUsePowerups(!usePowerups)}
              >
                <div className="toggle-slider"></div>
              </button>
            </div>

            <div className="modifier-toggle glass-panel">
              <div className="modifier-info">
                <div className="modifier-title"><Timer size={18} className="text-yellow" /> Блиц-таймер на ход</div>
                <div className="modifier-desc">Ограничивает время игрока для быстрых динамичных дуэлей.</div>
              </div>
              <select 
                className="select-timer-dropdown"
                value={blitzTimerVal}
                onChange={(e) => setBlitzTimerVal(Number(e.target.value))}
              >
                <option value={0}>Без таймера</option>
                <option value={10}>10 секунд (Ультра-блиц)</option>
                <option value={20}>20 секунд (Стандарт)</option>
                <option value={30}>30 секунд (Тактический)</option>
              </select>
            </div>
          </div>

          {/* Play buttons */}
          {opponentType === 'online' ? (
            <div className="online-actions">
              <button className="btn-primary start-btn" onClick={handleStartGame}>
                <Globe size={20} /> Создать комнату
              </button>
              
              {!showJoinInput ? (
                <button className="btn-secondary join-btn" onClick={() => setShowJoinInput(true)}>
                  Присоединиться по коду
                </button>
              ) : (
                <form onSubmit={handleJoinGame} className="join-form animate-fade-in">
                  <input 
                    type="text" 
                    placeholder="Введите 6-значный код комнаты" 
                    value={joinRoomCode}
                    onChange={(e) => setJoinRoomCode(e.target.value)}
                    maxLength={6}
                    className="room-code-input"
                  />
                  <div className="join-form-actions">
                    <button type="submit" className="btn-primary">Войти</button>
                    <button type="button" className="btn-secondary" onClick={() => setShowJoinInput(false)}>Отмена</button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <button className="btn-primary start-btn" onClick={handleStartGame}>
              <Play size={20} /> Начать игру
            </button>
          )}
        </div>

        {/* Right Column: Platform Navigation Cards */}
        <div className="menu-col-right">
          {/* Quick Stats / Coach card */}
          <div className="glass-panel stat-summary-card">
            <h3><Bot size={18} className="text-purple" /> AI Coach готов к работе</h3>
            <p>Сыграйте партию в любом режиме! После завершения наш тактический ИИ проведет полный разбор и разложит ваши ошибки, блестящие ходы и вилки по полочкам.</p>
          </div>

          {/* Navigation Items */}
          <div className="navigation-links-grid">
            <div className="nav-card glass-panel" onClick={() => setViewTab('shop')}>
              <ShoppingBag size={28} className="text-yellow" />
              <div>
                <h4>Магазин Скинов</h4>
                <p>Покупайте уникальные неоновые и золотые токены за монеты.</p>
              </div>
            </div>

            <div className="nav-card glass-panel" onClick={() => setViewTab('leaderboard')}>
              <Trophy size={28} className="text-cyan" />
              <div>
                <h4>Лидерборд городов</h4>
                <p>Узнайте, кто лучший игрок в Алматы или по всему миру.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass-panel">
            <h2><User size={22} /> Настройка профиля</h2>
            
            <div className="form-group">
              <label>Ваше имя в игре:</label>
              <input 
                type="text" 
                value={tempProfile.name}
                onChange={(e) => setTempProfile({...tempProfile, name: e.target.value})}
                maxLength={16}
                className="modal-text-input"
              />
            </div>

            <div className="form-group">
              <label>Ваш город:</label>
              <select
                value={tempProfile.city}
                onChange={(e) => setTempProfile({...tempProfile, city: e.target.value})}
                className="modal-select-input"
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

            <div className="modal-actions">
              <button className="btn-primary" onClick={handleSaveProfile}>Сохранить</button>
              <button className="btn-secondary" onClick={() => setIsEditingProfile(false)}>Отмена</button>
            </div>
          </div>
        </div>
      )}

      {/* Styled JSX Styles specifically for MainMenu components */}
      <style dangerouslySetInnerHTML={{__html: `
        .menu-container {
          display: flex;
          flex-direction: column;
          gap: 32px;
          animation: fadeIn 0.5s ease-out;
        }
        
        .menu-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 24px;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .logo-mark {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, hsl(var(--accent-neon)), hsl(280 85% 55%));
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.8rem;
          color: white;
        }

        .logo-section h1 {
          font-size: 2rem;
          margin: 0;
          background: linear-gradient(to right, #fff, #b19ffb);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .subtitle {
          margin: 4px 0 0 0;
          color: hsl(var(--text-secondary));
          font-size: 0.95rem;
        }

        .mini-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 8px 16px;
          cursor: pointer;
        }

        .avatar-placeholder {
          width: 40px;
          height: 40px;
          background: hsl(var(--accent-neon));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          color: white;
          font-family: 'Outfit', sans-serif;
        }

        .profile-name {
          font-weight: 600;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
        }

        .profile-sub {
          font-size: 0.8rem;
          color: hsl(var(--text-muted));
        }

        .menu-grid {
          display: grid;
          grid-template-columns: 1.3fr 0.9fr;
          gap: 32px;
        }

        @media (max-width: 900px) {
          .menu-grid {
            grid-template-columns: 1fr;
          }
        }

        .glow-neon-card {
          padding: 32px;
          border-color: rgba(139, 92, 246, 0.2);
          box-shadow: 0 10px 40px -15px rgba(139, 92, 246, 0.15);
        }

        .section-title {
          font-size: 1.4rem;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .mode-selection-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 10px;
          margin-bottom: 24px;
        }

        .mode-tab {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: hsl(var(--text-secondary));
          border-radius: 12px;
          padding: 14px 8px;
          cursor: pointer;
          font-weight: 600;
          font-family: 'Outfit', sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          transition: all 0.2s ease;
          font-size: 0.85rem;
        }

        .mode-tab:hover {
          background: rgba(255, 255, 255, 0.07);
          color: white;
        }

        .mode-tab.active {
          background: rgba(99, 102, 241, 0.15);
          border-color: hsl(var(--border-glow));
          color: white;
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.25);
        }

        .option-group {
          margin-bottom: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .sub-option {
          background: rgba(255, 255, 255, 0.02);
          padding: 16px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .difficulty-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr 1.5fr;
          gap: 8px;
          margin-top: 8px;
        }

        .diff-btn {
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 10px 4px;
          border-radius: 8px;
          color: hsl(var(--text-secondary));
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
          font-size: 0.85rem;
        }

        .diff-btn.active {
          background: hsl(var(--accent-neon));
          color: white;
          border-color: transparent;
        }

        .modifier-toggle {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
        }

        .modifier-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .modifier-title {
          font-weight: 600;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .text-cyan { color: hsl(var(--accent-cyan)); }
        .text-yellow { color: hsl(var(--accent-gold)); }
        .text-purple { color: hsl(var(--accent-neon)); }

        .modifier-desc {
          font-size: 0.8rem;
          color: hsl(var(--text-muted));
          max-width: 400px;
        }

        .toggle-switch {
          width: 50px;
          height: 26px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 13px;
          border: none;
          cursor: pointer;
          position: relative;
          padding: 0;
          transition: all 0.2s;
        }

        .toggle-switch.active {
          background: hsl(var(--accent-neon));
        }

        .toggle-slider {
          width: 20px;
          height: 20px;
          background: white;
          border-radius: 50%;
          position: absolute;
          top: 3px;
          left: 3px;
          transition: transform 0.2s;
        }

        .toggle-switch.active .toggle-slider {
          transform: translateX(24px);
        }

        .select-timer-dropdown {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 8px 16px;
          border-radius: 8px;
          font-family: 'Outfit', sans-serif;
          font-size: 0.9rem;
          cursor: pointer;
          outline: none;
        }

        .start-btn {
          width: 100%;
          justify-content: center;
          padding: 16px;
          font-size: 1.1rem;
        }

        .online-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .join-btn {
          width: 100%;
          justify-content: center;
          padding: 16px;
        }

        .join-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          background: rgba(255, 255, 255, 0.02);
          padding: 16px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .room-code-input {
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 12px;
          border-radius: 8px;
          text-align: center;
          font-family: 'Outfit', sans-serif;
          font-size: 1.1rem;
          letter-spacing: 0.2em;
          outline: none;
          text-transform: uppercase;
        }

        .room-code-input:focus {
          border-color: hsl(var(--accent-neon));
        }

        .join-form-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .menu-col-right {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .stat-summary-card {
          padding: 24px;
          background: linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(255, 255, 255, 0.02));
        }

        .stat-summary-card h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 1.15rem;
        }

        .stat-summary-card p {
          color: hsl(var(--text-secondary));
          font-size: 0.9rem;
          line-height: 1.6;
          margin: 0;
        }

        .navigation-links-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
        }

        .nav-card {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .nav-card:hover {
          transform: translateX(6px);
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .nav-card h4 {
          margin: 0 0 4px 0;
          font-size: 1.05rem;
        }

        .nav-card p {
          margin: 0;
          font-size: 0.85rem;
          color: hsl(var(--text-muted));
        }

        /* Modal styling */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
        }

        .modal-content {
          width: 100%;
          max-width: 440px;
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .modal-content h2 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          font-size: 1.4rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-group label {
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
        }

        .modal-text-input {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 12px;
          border-radius: 8px;
          font-size: 1rem;
          outline: none;
        }

        .modal-text-input:focus {
          border-color: hsl(var(--accent-neon));
        }

        .modal-select-input {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          padding: 12px;
          border-radius: 8px;
          font-size: 1rem;
          outline: none;
          cursor: pointer;
        }

        .modal-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 8px;
        }

        .animate-fade-in {
          animation: fadeIn 0.25s ease-out forwards;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
