import React, { useState, useEffect } from 'react';
import { 
  Zap, Award, TrendingUp, AlertTriangle, AlertCircle, 
  HelpCircle, ChevronLeft, ChevronRight, CornerDownRight, Play, Lock 
} from 'lucide-react';
import { analyzeMatch } from '../utils/coachEngine';

export default function AiCoach({
  history,
  usePowerups,
  playerProfile,
  resetGame,
  setGameMode,
  setViewTab
}) {
  const [analysis, setAnalysis] = useState([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stats, setStats] = useState({ red: {}, yellow: {} });

  const isPro = playerProfile.unlockedSkins.includes('pro_sub');

  // Analyze the match history on load
  useEffect(() => {
    if (history.length > 0) {
      const results = analyzeMatch(history, usePowerups);
      setAnalysis(results);
      setCurrentStepIndex(results.length - 1); // Start at the final move
      
      // Calculate Stats
      const calculateStats = (player) => {
        const playerMoves = results.filter(m => m.player === player);
        if (playerMoves.length === 0) return { accuracy: 100, blunders: 0, mistakes: 0, bests: 0 };
        
        const bests = playerMoves.filter(m => m.classification === 'best' || m.classification === 'forced').length;
        const blunders = playerMoves.filter(m => m.classification === 'blunder').length;
        const mistakes = playerMoves.filter(m => m.classification === 'mistake').length;
        
        // Custom Accuracy formula: (Bests * 100 + Goods * 80 + Mistakes * 40 - Blunders * 100) / total, clamped 0-100
        const goods = playerMoves.filter(m => m.classification === 'good').length;
        const total = playerMoves.length;
        const rawScore = ((bests * 100) + (goods * 80) + (mistakes * 40)) / total;
        const accuracy = Math.max(0, Math.min(100, Math.round(rawScore - (blunders * 25))));

        return {
          accuracy,
          bests,
          blunders,
          mistakes,
          total
        };
      };

      setStats({
        red: calculateStats('red'),
        yellow: calculateStats('yellow')
      });
    }
  }, [history, usePowerups]);

  // Construct board at the selected step
  const getBoardAtStep = (stepIdx) => {
    const tempB = Array(6).fill(null).map(() => Array(7).fill(null));
    for (let i = 0; i <= stepIdx; i++) {
      if (i >= history.length) break;
      const { player, col, row, powerUp } = history[i];
      
      if (powerUp === 'bomb') {
        // Bomb explosion
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < 6 && nc >= 0 && nc < 7) {
              tempB[nr][nc] = null;
            }
          }
        }
      } else {
        let finalCellVal = player;
        if (powerUp === 'shield') {
          finalCellVal = `${player}-shield`;
        }
        tempB[row][col] = finalCellVal;
      }
    }
    return tempB;
  };

  if (analysis.length === 0) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Анализ игры... Пожалуйста, подождите.</div>;
  }

  const currentMove = analysis[currentStepIndex];
  const boardAtStep = getBoardAtStep(currentStepIndex);

  // Locked move check (Free users only see the first 8 moves in coaching)
  const isStepLocked = !isPro && currentStepIndex >= 8;

  // Grade badge configuration
  const getGradeInfo = (grade) => {
    switch (grade) {
      case 'best':
        return { label: 'Лучший ход', class: 'grade-best', icon: <Award size={14} /> };
      case 'forced':
        return { label: 'Защита / Вынужденный', class: 'grade-forced', icon: <Zap size={14} /> };
      case 'fork':
        return { label: 'Победная вилка', class: 'grade-fork', icon: <Award size={14} /> };
      case 'mistake':
        return { label: 'Неточность', class: 'grade-mistake', icon: <AlertCircle size={14} /> };
      case 'blunder':
        return { label: 'Зевок', class: 'grade-blunder', icon: <AlertTriangle size={14} /> };
      default:
        return { label: 'Хороший ход', class: 'grade-good', icon: <HelpCircle size={14} /> };
    }
  };

  // Balance bar math (scoreBeforeMove values range from -300 to 300 generally)
  const evalScore = currentMove.scoreBeforeMove;
  // Normalize to percentage (0% Yellow win, 50% Even, 100% Red win)
  const getBalancePercentage = () => {
    const clamped = Math.max(-150, Math.min(150, evalScore));
    return ((clamped + 150) / 300) * 100;
  };

  return (
    <div className="coach-layout">
      {/* Top action row */}
      <div className="coach-top-actions">
        <button className="btn-secondary" onClick={() => setGameMode('playing')}>
          Вернуться в игру
        </button>
        <h2><Zap size={22} className="text-yellow" /> AI Coaching Hub</h2>
        <button className="btn-primary" onClick={() => resetGame(false)}>
          Главное меню
        </button>
      </div>

      {/* Main Grid: Left Statistics and Right Board Scrubbing */}
      <div className="coach-main-grid">
        {/* Left Column: Stats & Breakdown */}
        <div className="coach-stats-col">
          {/* Summary Accuracies */}
          <div className="glass-panel coach-card">
            <h3>Статистика матча</h3>
            <div className="stats-comparison">
              <div className="stat-player-node">
                <span className="player-badge-color red-dot"></span>
                <span className="stat-player-name">{playerProfile.name} (Вы)</span>
                <div className="accuracy-val text-red">{stats.red.accuracy}%</div>
                <div className="accuracy-label">Точность ходов</div>
              </div>

              <div className="stat-divider">VS</div>

              <div className="stat-player-node">
                <span className="player-badge-color yellow-dot"></span>
                <span className="stat-player-name">Соперник</span>
                <div className="accuracy-val text-yellow">{stats.yellow.accuracy}%</div>
                <div className="accuracy-label">Точность ходов</div>
              </div>
            </div>

            {/* Match tally detail table */}
            <table className="tally-table">
              <thead>
                <tr>
                  <th>Показатель</th>
                  <th className="text-red">Вы</th>
                  <th className="text-yellow">Опп</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Отличные / Вынужденные</td>
                  <td>{stats.red.bests}</td>
                  <td>{stats.yellow.bests}</td>
                </tr>
                <tr>
                  <td>Неточности</td>
                  <td>{stats.red.mistakes}</td>
                  <td>{stats.yellow.mistakes}</td>
                </tr>
                <tr>
                  <td>Зевки / Грубые ошибки</td>
                  <td className={stats.red.blunders > 0 ? 'text-red font-bold' : ''}>{stats.red.blunders}</td>
                  <td className={stats.yellow.blunders > 0 ? 'text-yellow font-bold' : ''}>{stats.yellow.blunders}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Coach Comments Explanation */}
          <div className="glass-panel coach-commentary-card glow-neon-card">
            <div className="coach-avatar-bubble">
              <div className="coach-avatar-img">🤖</div>
              <div>
                <span className="coach-name">Аналитик Альфа</span>
                <span className="coach-role">ИИ Тренер</span>
              </div>
            </div>

            {isStepLocked ? (
              <div className="locked-coaching-box animate-fade-in">
                <Lock size={32} className="text-yellow" />
                <h4>Анализ заблокирован</h4>
                <p>Полный пошаговый разбор матча (после 8-го хода) доступен только Pro пользователям.</p>
                <button className="btn-primary" onClick={() => setViewTab('shop')}>
                  Разблокировать Pro за $4.99
                </button>
              </div>
            ) : (
              <div className="commentary-content animate-fade-in">
                <div className="move-indicator-bar">
                  <span className="move-number-title">Ход {currentStepIndex + 1} ({currentMove.player === 'red' ? 'Красные' : 'Желтые'}):</span>
                  <div className={`grade-badge ${getGradeInfo(currentMove.classification).class}`}>
                    {getGradeInfo(currentMove.classification).icon}
                    {getGradeInfo(currentMove.classification).label}
                  </div>
                </div>

                <div className="coach-quote">
                  <CornerDownRight size={18} className="quote-arrow" />
                  <p>"{currentMove.comment}"</p>
                </div>

                {/* Tug of war bar */}
                <div className="evaluation-bar-container">
                  <div className="evaluation-bar-labels">
                    <span className="text-red">Преимущество Красных</span>
                    <span className="text-yellow">Преимущество Желтых</span>
                  </div>
                  <div className="evaluation-bar-track">
                    <div 
                      className="evaluation-bar-fill" 
                      style={{ width: `${getBalancePercentage()}%` }}
                    ></div>
                    <div className="evaluation-bar-marker" style={{ left: `${getBalancePercentage()}%` }}></div>
                  </div>
                  <div className="evaluation-score-text">
                    Оценка позиции: <strong>{evalScore > 0 ? `+${(evalScore/100).toFixed(1)}` : (evalScore/100).toFixed(1)}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Board & Timeline scrub */}
        <div className="coach-board-col">
          {/* Static Board Preview */}
          <div className="board-preview-container">
            <div className="board-chassis" style={{ background: isStepLocked ? 'rgba(0,0,0,0.8)' : '' }}>
              {isStepLocked ? (
                <div className="board-locked-overlay">
                  <Lock size={44} className="text-yellow" />
                </div>
              ) : (
                boardAtStep.map((row, r) => (
                  <div key={r} className="board-row">
                    {row.map((cell, c) => (
                      <div 
                        key={c} 
                        className={`board-cell ${r === currentMove.row && c === currentMove.col ? 'active-step-cell' : ''}`}
                      >
                        {cell && (
                          <div className={`token skin-${cell.split('-')[0] === 'red' ? (playerProfile.skin) : 'classic'} token-${cell.split('-')[0]}`}>
                            {cell.includes('shield') && (
                              <div className="token-shield-overlay">
                                <span style={{ fontSize: 9 }}>🛡️</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Timeline Controls */}
          <div className="timeline-scrubber-box glass-panel">
            <div className="scrub-buttons">
              <button 
                className="btn-secondary scrub-btn"
                disabled={currentStepIndex === 0}
                onClick={() => setCurrentStepIndex(currentStepIndex - 1)}
              >
                <ChevronLeft size={18} /> Назад
              </button>

              <span className="scrub-step-label">
                Ход {currentStepIndex + 1} из {analysis.length}
              </span>

              <button 
                className="btn-secondary scrub-btn"
                disabled={currentStepIndex === analysis.length - 1}
                onClick={() => setCurrentStepIndex(currentStepIndex + 1)}
              >
                Вперед <ChevronRight size={18} />
              </button>
            </div>

            {/* Dot Timeline */}
            <div className="timeline-track">
              {analysis.map((step, index) => (
                <button
                  key={index}
                  className={`timeline-dot ${index === currentStepIndex ? 'active' : ''} ${!isPro && index >= 8 ? 'locked-dot' : ''} ${step.player === 'red' ? 'dot-red' : 'dot-yellow'}`}
                  onClick={() => setCurrentStepIndex(index)}
                  title={`Ход ${index + 1}`}
                >
                  {!isPro && index >= 8 ? '🔒' : index + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .coach-layout {
          display: flex;
          flex-direction: column;
          gap: 24px;
          animation: fadeIn 0.4s ease-out;
        }

        .coach-top-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 16px;
        }

        .coach-top-actions h2 {
          margin: 0;
          font-size: 1.6rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .coach-main-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        @media (max-width: 900px) {
          .coach-main-grid {
            grid-template-columns: 1fr;
          }
        }

        .coach-stats-col {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .coach-card {
          padding: 24px;
        }

        .stats-comparison {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
        }

        .stat-player-node {
          display: flex;
          flex-direction: column;
          align-items: center;
          flex: 1;
        }

        .player-badge-color {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          margin-bottom: 8px;
        }

        .red-dot { background: hsl(var(--color-red)); }
        .yellow-dot { background: hsl(var(--color-yellow)); }

        .stat-player-name {
          font-weight: 600;
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
        }

        .accuracy-val {
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 2.2rem;
          margin: 4px 0;
        }

        .accuracy-label {
          font-size: 0.75rem;
          color: hsl(var(--text-muted));
          text-transform: uppercase;
        }

        .stat-divider {
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          color: rgba(255, 255, 255, 0.15);
          font-size: 1.2rem;
          padding: 0 16px;
        }

        .tally-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.9rem;
        }

        .tally-table th, .tally-table td {
          padding: 10px 8px;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .tally-table th:not(:first-child), .tally-table td:not(:first-child) {
          text-align: center;
        }

        .coach-commentary-card {
          padding: 24px;
          border-color: rgba(99, 102, 241, 0.15);
        }

        .coach-avatar-bubble {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .coach-avatar-img {
          font-size: 1.8rem;
          width: 44px;
          height: 44px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .coach-name {
          display: block;
          font-weight: 700;
          font-size: 0.95rem;
        }

        .coach-role {
          display: block;
          font-size: 0.8rem;
          color: hsl(var(--accent-gold));
        }

        .locked-coaching-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px;
          background: rgba(0,0,0,0.3);
          border-radius: 12px;
          border: 1px dashed rgba(255, 255, 255, 0.1);
        }

        .locked-coaching-box h4 {
          margin: 12px 0 6px 0;
        }

        .locked-coaching-box p {
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
          margin: 0 0 16px 0;
          max-width: 300px;
        }

        .move-indicator-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .move-number-title {
          font-weight: 600;
          font-size: 0.95rem;
        }

        .grade-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .grade-best { background: rgba(34, 197, 94, 0.15); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.3); }
        .grade-forced { background: rgba(59, 130, 246, 0.15); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); }
        .grade-fork { background: rgba(234, 179, 8, 0.15); color: #facc15; border: 1px solid rgba(234, 179, 8, 0.3); }
        .grade-mistake { background: rgba(249, 115, 22, 0.15); color: #ffedd5; border: 1px solid rgba(249, 115, 22, 0.3); }
        .grade-blunder { background: rgba(239, 68, 68, 0.15); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.3); }
        .grade-good { background: rgba(255, 255, 255, 0.05); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.1); }

        .coach-quote {
          display: flex;
          gap: 10px;
          background: rgba(255, 255, 255, 0.02);
          padding: 16px;
          border-radius: 12px;
          border-left: 3px solid hsl(var(--accent-neon));
          margin-bottom: 20px;
        }

        .quote-arrow {
          color: hsl(var(--accent-neon));
          flex-shrink: 0;
          margin-top: 2px;
        }

        .coach-quote p {
          margin: 0;
          font-style: italic;
          font-size: 0.95rem;
          line-height: 1.5;
        }

        /* Tug of war bar styles */
        .evaluation-bar-container {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .evaluation-bar-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          text-transform: uppercase;
        }

        .evaluation-bar-track {
          height: 10px;
          background: #ffd43f; /* Yellow base (starts at right) */
          border-radius: 5px;
          position: relative;
          overflow: hidden;
        }

        .evaluation-bar-fill {
          height: 100%;
          background: #ff4b72; /* Red fills from left */
          transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .evaluation-bar-marker {
          position: absolute;
          top: 0;
          bottom: 0;
          width: 2px;
          background: white;
          box-shadow: 0 0 4px white;
        }

        .evaluation-score-text {
          text-align: center;
          font-size: 0.8rem;
          color: hsl(var(--text-secondary));
        }

        /* Board right col styles */
        .coach-board-col {
          display: flex;
          flex-direction: column;
          gap: 20px;
          align-items: center;
        }

        .board-preview-container {
          background: rgba(18, 22, 35, 0.7);
          padding: 12px;
          border-radius: 20px;
          width: 100%;
          max-width: 440px;
        }

        .board-preview-container .board-chassis {
          gap: 8px;
          padding: 8px;
          border-radius: 12px;
          border-color: rgba(255, 255, 255, 0.05);
          position: relative;
        }

        .board-locked-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0,0,0,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          border-radius: 12px;
        }

        .board-preview-container .board-row {
          gap: 8px;
        }

        .board-preview-container .board-cell {
          box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.6);
        }

        .active-step-cell::after {
          content: '';
          position: absolute;
          inset: -1px;
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 0 10px white;
        }

        .timeline-scrubber-box {
          padding: 20px;
          width: 100%;
          max-width: 440px;
        }

        .scrub-buttons {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .scrub-btn {
          padding: 8px 16px;
          font-size: 0.9rem;
        }

        .scrub-step-label {
          font-weight: 600;
          font-size: 0.9rem;
        }

        .timeline-track {
          display: flex;
          gap: 6px;
          overflow-x: auto;
          padding-bottom: 8px;
        }

        .timeline-dot {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 2px solid rgba(255, 255, 255, 0.1);
          background: rgba(255, 255, 255, 0.03);
          color: hsl(var(--text-secondary));
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.8rem;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
        }

        .timeline-dot:hover:not(.locked-dot) {
          border-color: rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.08);
        }

        .timeline-dot.active {
          border-color: white;
          transform: scale(1.1);
        }

        .timeline-dot.dot-red.active {
          background: hsl(var(--color-red));
          color: white;
          box-shadow: 0 0 10px hsl(var(--color-red) / 0.5);
        }

        .timeline-dot.dot-yellow.active {
          background: hsl(var(--color-yellow));
          color: #121000;
          box-shadow: 0 0 10px hsl(var(--color-yellow) / 0.5);
        }

        .timeline-dot.locked-dot {
          opacity: 0.4;
          cursor: not-allowed;
        }
      `}} />
    </div>
  );
}
