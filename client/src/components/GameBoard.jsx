import React, { useState } from 'react';
import { Shield, Bomb, Zap, Send, ArrowLeft, RefreshCw, MessageSquare } from 'lucide-react';

const COLS = 7;

export default function GameBoard({
  board,
  currentPlayer,
  mySymbol,
  opponentType,
  opponentInfo,
  winner,
  winningCells,
  powerupsInventory,
  activePowerup,
  setActivePowerup,
  timeLeft,
  blitzTimerVal,
  roomId,
  onlineStatus,
  chatMessages,
  sendChatMessage,
  playerProfile,
  applyPiece,
  resetGame,
  requestRematch,
  setGameMode,
  usePowerups
}) {
  const [hoveredCol, setHoveredCol] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [showChat, setShowChat] = useState(false);

  const getSkinClass = (player) => {
    if (!player) return '';
    // Extract base color and shield
    const baseColor = player.split('-')[0]; // 'red' or 'yellow'
    const isRed = baseColor === 'red';
    
    // Choose active skin
    const skinName = isRed 
      ? (playerProfile?.skin || 'classic') 
      : (opponentType === 'online' ? (opponentInfo?.skin || 'classic') : 'classic');

    return `skin-${skinName} token-${baseColor}`;
  };

  const handleCellClick = (col) => {
    if (winner) return;
    
    // In online mode, verify it's my turn
    if (opponentType === 'online') {
      if (onlineStatus !== 'playing') return;
      if (currentPlayer !== mySymbol) return;
    }

    applyPiece(col, activePowerup);
  };

  const isWinningCell = (r, c) => {
    return winningCells.some(([wr, wc]) => wr === r && wc === c);
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput('');
  };

  // Turn status banner text (Russian)
  const getStatusText = () => {
    if (winner) {
      if (winner === 'draw') return 'Ничья! Никто не уступил.';
      
      if (opponentType === 'local') {
        return `Победил ${winner === 'red' ? 'Красный игрок' : 'Желтый игрок'}!`;
      }
      
      const won = (opponentType === 'ai' && winner === 'red') || 
                  (opponentType === 'online' && winner === mySymbol);
      return won ? 'Победа! Вы доказали свое превосходство.' : 'Поражение. В следующий раз получится лучше!';
    }

    if (opponentType === 'online') {
      if (onlineStatus === 'waiting') return 'Ожидание соперника... Поделитесь кодом!';
      return currentPlayer === mySymbol ? 'Ваш ход' : 'Ход соперника';
    }

    if (opponentType === 'ai') {
      return currentPlayer === 'red' ? 'Ваш ход' : 'Думает ИИ...';
    }

    return currentPlayer === 'red' ? 'Ход Красного' : 'Ход Желтого';
  };

  // Active player profile
  const activePlayerName = (player) => {
    if (player === 'red') {
      return opponentType === 'online' && mySymbol === 'yellow' ? (opponentInfo?.name || 'Соперник') : (playerProfile?.name || 'Игрок');
    } else {
      return opponentType === 'online' && mySymbol === 'red' ? (opponentInfo?.name || 'Соперник') : (opponentType === 'ai' ? 'ИИ Coach' : 'Игрок 2');
    }
  };

  const activePlayerSkin = (player) => {
    if (player === 'red') {
      return opponentType === 'online' && mySymbol === 'yellow' ? (opponentInfo?.skin || 'classic') : (playerProfile?.skin || 'classic');
    } else {
      return opponentType === 'online' && mySymbol === 'red' ? (opponentInfo?.skin || 'classic') : 'classic';
    }
  };

  return (
    <div className="board-layout">
      {/* Header Controls */}
      <div className="board-header">
        <button className="btn-secondary" onClick={() => resetGame(false)}>
          <ArrowLeft size={16} /> Меню
        </button>

        <div className="lobby-indicator">
          {opponentType === 'online' ? (
            <div className="online-badge glow-cyan">
              ROOM: <strong>{roomId}</strong>
            </div>
          ) : (
            <div className="badge">
              {opponentType === 'ai' ? 'Одиночная vs AI' : 'Локальная дуэль'}
            </div>
          )}
        </div>

        <button className="btn-secondary" onClick={requestRematch}>
          <RefreshCw size={16} /> Начать заново
        </button>
      </div>

      {/* Players Info Bar */}
      <div className="players-bar glass-panel">
        <div className={`player-node ${currentPlayer === 'red' ? 'active-turn glow-red' : ''}`}>
          <div className="player-avatar">
            <div className={`token token-red skin-${activePlayerSkin('red')}`} style={{ width: 32, height: 32 }}></div>
          </div>
          <div className="player-details">
            <span className="player-name-label">{activePlayerName('red')}</span>
            <span className="player-sub-label">{opponentType === 'online' && mySymbol === 'yellow' ? (opponentInfo?.city || 'Алматы') : (playerProfile?.city || 'Алматы')}</span>
          </div>
        </div>

        {/* Timer Ring */}
        {blitzTimerVal > 0 && !winner && (
          <div className="timer-display-node">
            <div className={`timer-ring-indicator ${timeLeft <= 5 ? 'timer-danger' : ''}`}>
              {timeLeft}с
            </div>
          </div>
        )}

        <div className={`player-node right-node ${currentPlayer === 'yellow' ? 'active-turn glow-yellow' : ''}`}>
          <div className="player-details" style={{ textAlign: 'right' }}>
            <span className="player-name-label">{activePlayerName('yellow')}</span>
            <span className="player-sub-label">{opponentType === 'online' && mySymbol === 'red' ? (opponentInfo?.city || 'Алматы') : (opponentType === 'ai' ? 'Алматы' : '')}</span>
          </div>
          <div className="player-avatar">
            <div className={`token token-yellow skin-${activePlayerSkin('yellow')}`} style={{ width: 32, height: 32 }}></div>
          </div>
        </div>
      </div>

      {/* Status banner */}
      <div className="game-status-banner">
        <h2>{getStatusText()}</h2>
      </div>

      {/* The main Connect 4 Grid */}
      <div className="game-board-container">
        {/* Columns hover beams */}
        <div className="columns-beams">
          {Array(COLS).fill(null).map((_, c) => (
            <div 
              key={c} 
              className={`column-beam ${hoveredCol === c ? 'active' : ''} ${currentPlayer === 'red' ? 'beam-red' : 'beam-yellow'}`}
              onClick={() => handleCellClick(c)}
              onMouseEnter={() => setHoveredCol(c)}
              onMouseLeave={() => setHoveredCol(null)}
            ></div>
          ))}
        </div>

        {/* The Grid Chassis */}
        <div className="board-chassis glass-panel">
          {board.map((row, r) => (
            <div key={r} className="board-row">
              {row.map((cell, c) => (
                <div 
                  key={c} 
                  className={`board-cell ${isWinningCell(r, c) ? 'winning-cell' : ''}`}
                  style={{ '--pulse-color': cell?.startsWith('red') ? '#ff4b72' : '#ffd43f' }}
                  onClick={() => handleCellClick(c)}
                  onMouseEnter={() => setHoveredCol(c)}
                  onMouseLeave={() => setHoveredCol(null)}
                >
                  {cell && (
                    <div className={`token ${getSkinClass(cell)} drop-animation`}>
                      {cell.includes('shield') && (
                        <div className="token-shield-overlay">
                          <Shield size={16} className="shield-icon" />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Power-ups Panel (Tactics Mode) */}
      {usePowerups && (
        <div className="powerups-panel glass-panel">
          <div className="powerups-title">Тактический арсенал (один за игру):</div>
          <div className="powerups-row">
            <button 
              className={`powerup-btn ${activePowerup === 'bomb' ? 'active glow-cyan' : ''}`}
              disabled={winner || powerupsInventory[currentPlayer]?.bomb <= 0}
              onClick={() => setActivePowerup(activePowerup === 'bomb' ? null : 'bomb')}
            >
              <Bomb size={20} className="text-cyan" />
              <div className="powerup-btn-info">
                <span>Бомба</span>
                <span className="powerup-count">({powerupsInventory[currentPlayer]?.bomb || 0})</span>
              </div>
            </button>

            <button 
              className={`powerup-btn ${activePowerup === 'shield' ? 'active glow-yellow' : ''}`}
              disabled={winner || powerupsInventory[currentPlayer]?.shield <= 0}
              onClick={() => setActivePowerup(activePowerup === 'shield' ? null : 'shield')}
            >
              <Shield size={20} className="text-yellow" />
              <div className="powerup-btn-info">
                <span>Щит</span>
                <span className="powerup-count">({powerupsInventory[currentPlayer]?.shield || 0})</span>
              </div>
            </button>

            <button 
              className={`powerup-btn ${activePowerup === 'extra' ? 'active glow-red' : ''}`}
              disabled={winner || powerupsInventory[currentPlayer]?.extra <= 0}
              onClick={() => setActivePowerup(activePowerup === 'extra' ? null : 'extra')}
            >
              <Zap size={20} className="text-red" />
              <div className="powerup-btn-info">
                <span>Второй ход</span>
                <span className="powerup-count">({powerupsInventory[currentPlayer]?.extra || 0})</span>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* Post game analysis action */}
      {winner && (
        <div className="post-game-coach-call animate-fade-in">
          <button className="btn-primary" onClick={() => setGameMode('coaching')}>
            <Zap size={18} /> Анализ партии от AI Coach
          </button>
        </div>
      )}

      {/* Online Chat Overlay Toggle */}
      {opponentType === 'online' && (
        <>
          <button className="chat-toggle-btn glass-panel" onClick={() => setShowChat(!showChat)}>
            <MessageSquare size={20} />
            {chatMessages.length > 0 && <span className="chat-unread-dot"></span>}
          </button>

          {showChat && (
            <div className="chat-box glass-panel animate-fade-in">
              <div className="chat-header">Чат с соперником</div>
              <div className="chat-body">
                {chatMessages.map((msg, index) => (
                  <div key={index} className={`chat-msg ${msg.sender === mySymbol ? 'my-msg' : 'opp-msg'}`}>
                    <div className="chat-sender-name">
                      {msg.sender === mySymbol ? 'Вы' : opponentInfo.name}
                    </div>
                    <div className="chat-text">{msg.text}</div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendChat} className="chat-footer">
                <input 
                  type="text" 
                  placeholder="Сообщение..." 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit"><Send size={16} /></button>
              </form>
            </div>
          )}
        </>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .board-layout {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
          max-width: 720px;
          margin: 0 auto;
          width: 100%;
          animation: fadeIn 0.4s ease-out;
        }

        .board-header {
          display: flex;
          justify-content: space-between;
          width: 100%;
          align-items: center;
        }

        .lobby-indicator .online-badge {
          background: rgba(0, 243, 255, 0.1);
          border: 1px solid rgba(0, 243, 255, 0.3);
          padding: 6px 14px;
          border-radius: 20px;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.9rem;
        }

        .players-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
          padding: 16px 24px;
        }

        .player-node {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 12px;
          border-radius: 12px;
          border: 2px solid transparent;
          transition: all 0.3s;
        }

        .player-node.active-turn {
          border-color: rgba(255, 255, 255, 0.15);
          background: rgba(255, 255, 255, 0.03);
        }

        .glow-red.active-turn {
          box-shadow: 0 0 12px hsl(var(--color-red) / 0.2);
          border-color: hsl(var(--color-red) / 0.5);
        }

        .glow-yellow.active-turn {
          box-shadow: 0 0 12px hsl(var(--color-yellow) / 0.2);
          border-color: hsl(var(--color-yellow) / 0.5);
        }

        .player-name-label {
          display: block;
          font-weight: 700;
          font-size: 1rem;
          font-family: 'Outfit', sans-serif;
        }

        .player-sub-label {
          display: block;
          font-size: 0.8rem;
          color: hsl(var(--text-muted));
        }

        .timer-display-node {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .timer-ring-indicator {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 3px solid hsl(var(--accent-cyan));
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.95rem;
          box-shadow: 0 0 10px rgba(0, 243, 255, 0.2);
          animation: pulse 1s infinite alternate;
        }

        .timer-ring-indicator.timer-danger {
          border-color: hsl(var(--color-red));
          color: hsl(var(--color-red));
          box-shadow: 0 0 10px rgba(255, 75, 114, 0.4);
        }

        .game-status-banner {
          text-align: center;
          margin-top: 8px;
        }

        .game-status-banner h2 {
          font-size: 1.35rem;
          margin: 0;
          color: hsl(var(--text-primary));
        }

        /* Board grid chassis */
        .game-board-container {
          position: relative;
          background: rgba(18, 22, 35, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.05);
          padding: 16px;
          border-radius: 24px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
          width: 100%;
        }

        .board-chassis {
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: rgba(22, 28, 48, 0.8);
          border: 2px solid rgba(99, 102, 241, 0.2);
          padding: 12px;
          border-radius: 16px;
        }

        .board-row {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 12px;
        }

        .board-cell {
          aspect-ratio: 1;
          background: #090c15;
          border-radius: 50%;
          box-shadow: inset 0 4px 10px rgba(0, 0, 0, 0.6);
          position: relative;
          cursor: pointer;
          overflow: hidden;
        }

        /* Column Beams */
        .columns-beams {
          position: absolute;
          inset: 16px;
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 12px;
          pointer-events: none;
          z-index: 1;
        }

        .column-beam {
          height: 100%;
          border-radius: 10px;
          opacity: 0;
          transition: opacity 0.2s ease;
          cursor: pointer;
          pointer-events: auto;
        }

        .column-beam.active {
          opacity: 0.08;
        }

        .beam-red.active {
          background: linear-gradient(to bottom, hsl(var(--color-red)), transparent);
        }

        .beam-yellow.active {
          background: linear-gradient(to bottom, hsl(var(--color-yellow)), transparent);
        }

        .token-shield-overlay {
          position: absolute;
          inset: 0;
          border: 2.5px dashed hsl(var(--accent-cyan));
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: spin 6s linear infinite;
        }

        .shield-icon {
          color: hsl(var(--accent-cyan));
          filter: drop-shadow(0 0 3px hsl(var(--accent-cyan)));
        }

        /* Powerups Styles */
        .powerups-panel {
          width: 100%;
          padding: 16px;
          margin-top: 8px;
        }

        .powerups-title {
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
          margin-bottom: 12px;
        }

        .powerups-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 12px;
        }

        .powerup-btn {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 12px;
          padding: 10px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 10px;
          transition: all 0.2s;
        }

        .powerup-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.08);
          transform: translateY(-2px);
        }

        .powerup-btn.active {
          background: rgba(255, 255, 255, 0.1);
          border-color: white;
        }

        .powerup-btn-info {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          font-size: 0.85rem;
        }

        .powerup-btn-info span:first-child {
          font-weight: 600;
        }

        .powerup-count {
          color: hsl(var(--text-muted));
          font-size: 0.75rem;
        }

        .powerup-btn:disabled {
          opacity: 0.25;
          cursor: not-allowed;
        }

        .text-cyan { color: hsl(var(--accent-cyan)); }
        .text-yellow { color: hsl(var(--accent-gold)); }
        .text-red { color: hsl(var(--color-red)); }

        .post-game-coach-call {
          margin-top: 12px;
          width: 100%;
        }

        .post-game-coach-call button {
          width: 100%;
          justify-content: center;
          padding: 14px;
        }

        /* Chat overlays styles */
        .chat-toggle-btn {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
        }

        .chat-unread-dot {
          position: absolute;
          top: 0;
          right: 0;
          width: 12px;
          height: 12px;
          background: hsl(var(--accent-cyan));
          border-radius: 50%;
          border: 2px solid hsl(var(--bg-deep));
        }

        .chat-box {
          position: fixed;
          bottom: 84px;
          right: 24px;
          width: 320px;
          height: 400px;
          display: flex;
          flex-direction: column;
          z-index: 10;
          overflow: hidden;
        }

        .chat-header {
          padding: 12px;
          background: rgba(255, 255, 255, 0.05);
          font-weight: 600;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 0.9rem;
        }

        .chat-body {
          flex-grow: 1;
          padding: 12px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .chat-msg {
          max-width: 80%;
          padding: 8px 12px;
          border-radius: 12px;
          font-size: 0.85rem;
          display: flex;
          flex-direction: column;
        }

        .my-msg {
          align-self: flex-end;
          background: hsl(var(--accent-neon) / 0.3);
          border: 1px solid hsl(var(--accent-neon) / 0.5);
          border-bottom-right-radius: 4px;
        }

        .opp-msg {
          align-self: flex-start;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-bottom-left-radius: 4px;
        }

        .chat-sender-name {
          font-size: 0.7rem;
          color: hsl(var(--text-muted));
          margin-bottom: 2px;
        }

        .chat-text {
          word-break: break-all;
        }

        .chat-footer {
          padding: 8px;
          background: rgba(255, 255, 255, 0.03);
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          gap: 8px;
        }

        .chat-footer input {
          flex-grow: 1;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 6px;
          color: white;
          padding: 6px 10px;
          font-size: 0.85rem;
          outline: none;
        }

        .chat-footer button {
          background: hsl(var(--accent-neon));
          color: white;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          from { transform: scale(1); }
          to { transform: scale(1.05); }
        }
      `}} />
    </div>
  );
}
