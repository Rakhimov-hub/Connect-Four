import React from 'react';
import { ShoppingBag, Coins, Sparkles, ArrowLeft, Check, Lock } from 'lucide-react';

const SKINS = [
  { id: 'classic', name: 'Classic Red & Yellow', cost: 0, desc: 'Классические глянцевые токены Connect 4.' },
  { id: 'neon', name: 'Cyber Neon Glow', cost: 50, desc: 'Футуристичные неоновые кольца с внутренним свечением.' },
  { id: 'holo', name: 'Multiverse Hologram', cost: 100, desc: 'Переливающиеся голографические градиенты.' },
  { id: 'wood', name: 'Wooden Retro Craft', cost: 150, desc: 'Кастомные деревянные фишки из полированного дуба.' },
  { id: 'gold', name: 'Golden Emperor Pro', cost: 'PRO', desc: 'Королевские золотые и обсидиановые токены с гравировкой.' }
];

export default function SkinsShop({
  playerProfile,
  saveProfile,
  setViewTab,
  setOpenUpgradeModal
}) {
  const isPro = playerProfile?.unlockedSkins?.includes('pro_sub') || false;

  const handleBuySkin = (skin) => {
    if (skin.cost === 'PRO') {
      setOpenUpgradeModal(true);
      return;
    }

    if (playerProfile.coins < skin.cost) {
      alert('Недостаточно монет! Побеждайте в матчах, чтобы заработать монеты.');
      return;
    }

    const updatedProfile = {
      ...playerProfile,
      coins: playerProfile.coins - skin.cost,
      unlockedSkins: [...playerProfile.unlockedSkins, skin.id]
    };
    saveProfile(updatedProfile);
  };

  const handleEquipSkin = (skinId) => {
    const updatedProfile = {
      ...playerProfile,
      skin: skinId
    };
    saveProfile(updatedProfile);
  };

  return (
    <div className="shop-container">
      {/* Header */}
      <div className="shop-header">
        <button className="btn-secondary" onClick={() => setViewTab('menu')}>
          <ArrowLeft size={16} /> Назад
        </button>
        <h2><ShoppingBag size={24} className="text-yellow" /> Магазин Скинов</h2>
        
        <div className="coins-balance glass-panel">
          <Coins size={18} className="text-yellow" />
          <span><strong>{playerProfile.coins}</strong> монет</span>
        </div>
      </div>

      {/* Pro Premium Upgrade Promo Banner */}
      {!isPro ? (
        <div className="pro-promo-banner glass-panel glow-neon-card">
          <div className="pro-promo-info">
            <div className="pro-promo-badge">PRO subscription</div>
            <h3>Разблокируйте полный доступ к платформе</h3>
            <ul>
              <li>✨ Безлимитный разбор партий от AI Coach (без лимита на ходы)</li>
              <li>👑 Премиальный скин "Golden Emperor Pro"</li>
              <li>🛡️ Выделенный статус в лидерборде городов</li>
              <li>⚡ Ранний доступ к тестированию новых power-ups</li>
            </ul>
          </div>
          <div className="pro-promo-action">
            <button className="btn-primary pro-buy-btn" onClick={() => setOpenUpgradeModal(true)}>
              Получить Pro за $4.99
            </button>
          </div>
        </div>
      ) : (
        <div className="pro-success-banner glass-panel">
          <Sparkles size={24} className="text-gold" />
          <div>
            <h3>Вы являетесь Pro-подписчиком!</h3>
            <p>Вам доступны все преимущества: безлимитный ИИ-анализ и эксклюзивный золотой скин.</p>
          </div>
        </div>
      )}

      {/* Grid List of Skins */}
      <div className="skins-grid">
        {SKINS.map((skin) => {
          const isUnlocked = playerProfile?.unlockedSkins?.includes(skin.id) || (skin.id === 'gold' && isPro);
          const isEquipped = playerProfile?.skin === skin.id;
          const isProSkin = skin.cost === 'PRO';

          return (
            <div key={skin.id} className={`skin-card glass-panel ${isEquipped ? 'equipped-card' : ''}`}>
              {/* Skin Token preview */}
              <div className="skin-preview-sphere">
                <div className={`token token-red skin-${skin.id}`} style={{ width: 80, height: 80 }}></div>
              </div>

              {/* Skin Info */}
              <div className="skin-details">
                <div className="skin-name-row">
                  <h4>{skin.name}</h4>
                  {isProSkin && <span className="badge badge-pro">Pro</span>}
                </div>
                <p className="skin-desc">{skin.desc}</p>

                {/* Footer action button */}
                <div className="skin-action-row">
                  {isUnlocked ? (
                    isEquipped ? (
                      <button className="btn-secondary equipped-btn" disabled>
                        <Check size={16} /> Экипировано
                      </button>
                    ) : (
                      <button className="btn-primary equip-btn" onClick={() => handleEquipSkin(skin.id)}>
                        Экипировать
                      </button>
                    )
                  ) : (
                    <button 
                      className={`btn-primary purchase-btn ${isProSkin ? 'pro-btn' : ''}`}
                      onClick={() => handleBuySkin(skin)}
                    >
                      {isProSkin ? (
                        <>
                          <Lock size={16} /> Разблокировать
                        </>
                      ) : (
                        <>
                          <Coins size={16} /> Купить за {skin.cost}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .shop-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
          animation: fadeIn 0.4s ease-out;
        }

        .shop-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 16px;
        }

        .shop-header h2 {
          margin: 0;
          font-size: 1.6rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .coins-balance {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
        }

        .pro-promo-banner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 32px;
          border-color: rgba(223, 183, 108, 0.3);
          background: linear-gradient(135deg, rgba(223, 183, 108, 0.08), rgba(255, 255, 255, 0.01));
        }

        @media (max-width: 900px) {
          .pro-promo-banner {
            flex-direction: column;
            gap: 20px;
            align-items: flex-start;
          }
          .pro-promo-action {
            width: 100%;
          }
          .pro-buy-btn {
            width: 100%;
            justify-content: center;
          }
        }

        .pro-promo-badge {
          background: linear-gradient(135deg, #dfb76c, #8c6013);
          color: #121000;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          padding: 4px 8px;
          border-radius: 4px;
          width: fit-content;
          margin-bottom: 12px;
          letter-spacing: 0.05em;
        }

        .pro-promo-info h3 {
          font-size: 1.3rem;
          margin: 0 0 12px 0;
        }

        .pro-promo-info ul {
          margin: 0;
          padding-left: 20px;
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
        }

        .pro-success-banner {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          border-color: rgba(223, 183, 108, 0.3);
          background: rgba(223, 183, 108, 0.03);
        }

        .pro-success-banner h3 {
          margin: 0 0 4px 0;
          font-size: 1.1rem;
          color: #dfb76c;
        }

        .pro-success-banner p {
          margin: 0;
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
        }

        .text-gold { color: #dfb76c; }

        .skins-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 20px;
        }

        .skin-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 24px;
          text-align: center;
          gap: 20px;
          position: relative;
        }

        .equipped-card {
          border-color: hsl(var(--accent-neon));
          box-shadow: 0 0 15px hsl(var(--accent-neon) / 0.15);
        }

        .skin-preview-sphere {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skin-details {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: 100%;
        }

        .skin-name-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .skin-name-row h4 {
          margin: 0;
          font-size: 1.1rem;
        }

        .skin-desc {
          margin: 0;
          font-size: 0.85rem;
          color: hsl(var(--text-muted));
          height: 40px;
        }

        .skin-action-row {
          width: 100%;
          margin-top: 12px;
        }

        .skin-action-row button {
          width: 100%;
          justify-content: center;
        }

        .equipped-btn {
          opacity: 0.7;
        }

        .pro-btn {
          background: linear-gradient(135deg, #dfb76c, #8c6013);
          color: #121000;
          box-shadow: 0 4px 15px rgba(223, 183, 108, 0.2);
        }
        
        .pro-btn:hover {
          box-shadow: 0 6px 20px rgba(223, 183, 108, 0.4);
        }
      `}} />
    </div>
  );
}
