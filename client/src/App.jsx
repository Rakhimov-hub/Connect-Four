import React, { useState } from 'react';
import { useGameLogic } from './hooks/useGameLogic';
import MainMenu from './components/MainMenu';
import GameBoard from './components/GameBoard';
import AiCoach from './components/AiCoach';
import Leaderboard from './components/Leaderboard';
import SkinsShop from './components/SkinsShop';
import ProUpgradeModal from './components/ProUpgradeModal';
import LoginRegister from './components/LoginRegister';
import { Sparkles, Trophy, ShoppingBag, Gamepad2, Coins, LogOut } from 'lucide-react';

export default function App() {
  const game = useGameLogic();
  const [viewTab, setViewTab] = useState('menu'); // 'menu', 'shop', 'leaderboard'
  const [openUpgradeModal, setOpenUpgradeModal] = useState(false);

  const isPro = game.playerProfile?.unlockedSkins?.includes('pro_sub') || false;

  if (!game.isLoggedIn) {
    return (
      <div className="app-container">
        <LoginRegister onLoginSuccess={game.handleLoginSuccess} />
        <footer className="app-footer">
          <p>© 2026 Connect 4: Blitz & Tactics Arena. Все права защищены. Разработано ИИ Antigravity.</p>
        </footer>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Dynamic Header */}
      {game.gameMode === 'menu' && (
        <nav className="navbar glass-panel">
          <div className="navbar-brand" onClick={() => setViewTab('menu')}>
            <Gamepad2 size={24} className="text-neon" />
            <span>Connect 4 Arena</span>
          </div>

          <div className="navbar-links">
            <button 
              className={`nav-link ${viewTab === 'menu' ? 'active' : ''}`}
              onClick={() => setViewTab('menu')}
            >
              Игры
            </button>
            <button 
              className={`nav-link ${viewTab === 'shop' ? 'active' : ''}`}
              onClick={() => setViewTab('shop')}
            >
              <ShoppingBag size={14} style={{ marginRight: 4 }} /> Магазин
            </button>
            <button 
              className={`nav-link ${viewTab === 'leaderboard' ? 'active' : ''}`}
              onClick={() => setViewTab('leaderboard')}
            >
              <Trophy size={14} style={{ marginRight: 4 }} /> Лидеры
            </button>
          </div>

          <div className="navbar-actions">
            <div className="user-profile-badge">
              <span className="user-name">{game.playerProfile.name}</span>
              <span className="user-mmr">({game.playerProfile.mmr} MMR)</span>
            </div>

            <div className="coins-indicator">
              <Coins size={16} className="text-yellow" />
              <span>{game.playerProfile.coins}</span>
            </div>

            {!isPro ? (
              <button className="btn-primary pro-upgrade-nav-btn glow-gold" onClick={() => setOpenUpgradeModal(true)}>
                <Sparkles size={14} /> Upgrade to Pro
              </button>
            ) : (
              <span className="badge badge-pro">Pro Аккаунт</span>
            )}

            <button className="btn-secondary logout-btn" onClick={game.handleLogout}>
              <LogOut size={14} style={{ marginRight: 4 }} /> Выйти
            </button>
          </div>
        </nav>
      )}

      {/* Main Content Area */}
      <main className="content-container">
        {game.gameMode === 'menu' ? (
          <>
            {viewTab === 'menu' && (
              <MainMenu
                opponentType={game.opponentType}
                setOpponentType={game.setOpponentType}
                aiDifficulty={game.aiDifficulty}
                setAiDifficulty={game.setAiDifficulty}
                usePowerups={game.usePowerups}
                setUsePowerups={game.setUsePowerups}
                blitzTimerVal={game.blitzTimerVal}
                setBlitzTimerVal={game.setBlitzTimerVal}
                playerProfile={game.playerProfile}
                saveProfile={game.saveProfile}
                connectOnline={game.connectOnline}
                setGameMode={game.setGameMode}
                resetGame={game.resetGame}
                setViewTab={setViewTab}
                onlineStatus={game.onlineStatus}
                roomId={game.roomId}
              />
            )}

            {viewTab === 'shop' && (
              <SkinsShop
                playerProfile={game.playerProfile}
                saveProfile={game.saveProfile}
                setViewTab={setViewTab}
                setOpenUpgradeModal={setOpenUpgradeModal}
              />
            )}

            {viewTab === 'leaderboard' && (
              <Leaderboard
                playerProfile={game.playerProfile}
                setViewTab={setViewTab}
              />
            )}
          </>
        ) : game.gameMode === 'coaching' ? (
          <AiCoach
            history={game.history}
            usePowerups={game.usePowerups}
            playerProfile={game.playerProfile}
            resetGame={game.resetGame}
            setGameMode={game.setGameMode}
            setViewTab={setViewTab}
          />
        ) : (
          <GameBoard
            board={game.board}
            currentPlayer={game.currentPlayer}
            mySymbol={game.mySymbol}
            opponentType={game.opponentType}
            opponentInfo={game.opponentInfo}
            winner={game.winner}
            winningCells={game.winningCells}
            powerupsInventory={game.powerupsInventory}
            activePowerup={game.activePowerup}
            setActivePowerup={game.setActivePowerup}
            timeLeft={game.timeLeft}
            blitzTimerVal={game.blitzTimerVal}
            roomId={game.roomId}
            onlineStatus={game.onlineStatus}
            chatMessages={game.chatMessages}
            sendChatMessage={game.sendChatMessage}
            playerProfile={game.playerProfile}
            applyPiece={game.applyPiece}
            resetGame={game.resetGame}
            requestRematch={game.requestRematch}
            setGameMode={game.setGameMode}
            usePowerups={game.usePowerups}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>© 2026 Connect 4: Blitz & Tactics Arena. Все права защищены. Разработано ИИ Antigravity.</p>
      </footer>

      {/* Stripe Payment Modal */}
      {openUpgradeModal && (
        <ProUpgradeModal
          playerProfile={game.playerProfile}
          saveProfile={game.saveProfile}
          onClose={() => setOpenUpgradeModal(false)}
        />
      )}

      {/* Styling specific to general App Shell */}
      <style dangerouslySetInnerHTML={{__html: `
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 28px;
          margin-bottom: 24px;
        }

        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: 'Outfit', sans-serif;
          font-weight: 800;
          font-size: 1.25rem;
          cursor: pointer;
          color: white;
        }

        .text-neon { color: hsl(var(--accent-neon)); }

        .navbar-links {
          display: flex;
          gap: 8px;
        }

        .nav-link {
          background: transparent;
          border: none;
          color: hsl(var(--text-secondary));
          font-family: 'Outfit', sans-serif;
          font-weight: 600;
          font-size: 0.95rem;
          padding: 8px 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .nav-link:hover {
          background: rgba(255, 255, 255, 0.05);
          color: white;
        }

        .nav-link.active {
          background: rgba(255, 255, 255, 0.08);
          color: white;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .coins-indicator {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 6px 12px;
          border-radius: 20px;
          font-weight: 700;
          font-size: 0.9rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .user-profile-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.08);
          padding: 6px 12px;
          border-radius: 20px;
          font-weight: 600;
          font-size: 0.9rem;
          font-family: 'Space Grotesk', sans-serif;
        }

        .user-name {
          color: white;
        }

        .user-mmr {
          color: hsl(var(--accent-neon));
          font-weight: 700;
        }

        .logout-btn {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #fca5a5;
          padding: 8px 14px;
          font-size: 0.85rem;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          font-weight: 600;
          transition: all 0.2s;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          box-shadow: 0 0 10px rgba(239, 68, 68, 0.2);
        }

        .pro-upgrade-nav-btn {
          padding: 8px 16px;
          font-size: 0.85rem;
          border-radius: 8px;
        }

        .glow-gold {
          background: linear-gradient(135deg, #dfb76c, #8c6013);
          color: #121000;
          box-shadow: 0 4px 12px rgba(223, 183, 108, 0.2);
        }

        .glow-gold:hover {
          box-shadow: 0 6px 15px rgba(223, 183, 108, 0.4);
        }

        .content-container {
          flex-grow: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .app-footer {
          margin-top: auto;
          padding: 32px 0 16px 0;
          text-align: center;
          border-top: 1px solid rgba(255, 255, 255, 0.03);
        }

        .app-footer p {
          color: hsl(var(--text-muted));
          font-size: 0.8rem;
          margin: 0;
        }
      `}} />
    </div>
  );
}
