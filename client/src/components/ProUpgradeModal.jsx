import React, { useState } from 'react';
import { CreditCard, Lock, Sparkles, X, CheckCircle2 } from 'lucide-react';

export default function ProUpgradeModal({
  playerProfile,
  saveProfile,
  onClose
}) {
  const [paymentState, setPaymentState] = useState('form'); // 'form', 'processing', 'success'
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/29');
  const [cvc, setCvc] = useState('•••');

  const handlePay = (e) => {
    e.preventDefault();
    setPaymentState('processing');

    // Simulate Stripe payment processing
    setTimeout(() => {
      setPaymentState('success');

      // Update player profile: unlock "pro_sub"
      const updatedProfile = {
        ...playerProfile,
        unlockedSkins: [...playerProfile.unlockedSkins, 'pro_sub']
      };
      saveProfile(updatedProfile);
    }, 2000);
  };

  return (
    <div className="payment-modal-overlay animate-fade-in">
      <div className="payment-modal-content glass-panel glow-neon-card">
        {/* Close Button */}
        {paymentState !== 'processing' && (
          <button className="payment-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        )}

        {paymentState === 'form' && (
          <form onSubmit={handlePay} className="payment-form animate-fade-in">
            <div className="payment-header">
              <div className="pro-badge"><Sparkles size={12} style={{ marginRight: 4 }} /> PRO SUBSCRIPTION</div>
              <h3>Оформление подписки Connect 4 Pro</h3>
              <p className="payment-price">Единоразовый платёж: <strong>$4.99</strong></p>
            </div>

            <div className="card-input-wrapper">
              <label><CreditCard size={14} style={{ marginRight: 6 }} /> Данные банковской карты</label>
              
              <div className="stripe-input-element">
                <input 
                  type="text" 
                  value={cardNumber} 
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="stripe-input num-input"
                  placeholder="Номер карты"
                />
                <div className="stripe-input-row">
                  <input 
                    type="text" 
                    value={expiry} 
                    onChange={(e) => setExpiry(e.target.value)}
                    className="stripe-input exp-input"
                    placeholder="ММ/ГГ"
                  />
                  <input 
                    type="text" 
                    value={cvc} 
                    onChange={(e) => setCvc(e.target.value)}
                    className="stripe-input cvc-input"
                    placeholder="CVC"
                  />
                </div>
              </div>
              <span className="stripe-secure-note"><Lock size={10} style={{ marginRight: 4 }} /> Защищено сквозным шифрованием Stripe</span>
            </div>

            <button type="submit" className="btn-primary pay-submit-btn">
              Оплатить $4.99
            </button>
          </form>
        )}

        {paymentState === 'processing' && (
          <div className="payment-processing-state animate-fade-in">
            <div className="payment-spinner"></div>
            <h4>Безопасная обработка транзакции...</h4>
            <p>Связываемся со шлюзом Stripe API</p>
          </div>
        )}

        {paymentState === 'success' && (
          <div className="payment-success-state animate-fade-in">
            <CheckCircle2 size={54} className="text-gold animate-bounce" />
            <h3>Оплата прошла успешно!</h3>
            <p>Вы успешно обновились до статуса Connect 4 Pro. Пошаговый разбор партий и скин "Golden Emperor Pro" теперь разблокированы.</p>
            
            <button className="btn-primary success-done-btn" onClick={onClose}>
              Начать пользоваться
            </button>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .payment-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.85);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 200;
        }

        .payment-modal-content {
          width: 100%;
          max-width: 420px;
          padding: 32px;
          position: relative;
          border-color: rgba(223, 183, 108, 0.2);
          box-shadow: 0 0 40px rgba(223, 183, 108, 0.1);
        }

        .payment-close-btn {
          position: absolute;
          top: 16px;
          right: 16px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: white;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .payment-close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .payment-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .pro-badge {
          background: linear-gradient(135deg, #dfb76c, #8c6013);
          color: #121000;
          font-size: 0.65rem;
          font-weight: 800;
          padding: 4px 10px;
          border-radius: 20px;
          width: fit-content;
          margin: 0 auto 12px auto;
          letter-spacing: 0.05em;
        }

        .payment-header h3 {
          margin: 0 0 6px 0;
          font-size: 1.25rem;
        }

        .payment-price {
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
          margin: 0;
        }

        .payment-price strong {
          color: #dfb76c;
          font-size: 1.15rem;
        }

        .card-input-wrapper {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 24px;
        }

        .card-input-wrapper label {
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
          display: flex;
          align-items: center;
        }

        .stripe-input-element {
          background: rgba(0, 0, 0, 0.35);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 6px 12px;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .stripe-input {
          background: transparent;
          border: none;
          color: white;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 0.95rem;
          outline: none;
          padding: 6px 0;
        }

        .num-input {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .stripe-input-row {
          display: grid;
          grid-template-columns: 1fr 80px;
          gap: 12px;
        }

        .cvc-input {
          text-align: right;
        }

        .stripe-secure-note {
          font-size: 0.7rem;
          color: hsl(var(--text-muted));
          display: flex;
          align-items: center;
        }

        .pay-submit-btn {
          width: 100%;
          justify-content: center;
          padding: 14px;
          font-size: 1.05rem;
          background: linear-gradient(135deg, #dfb76c, #8c6013);
          color: #121000;
          box-shadow: 0 4px 15px rgba(223, 183, 108, 0.2);
        }

        .pay-submit-btn:hover {
          box-shadow: 0 6px 20px rgba(223, 183, 108, 0.4);
          filter: brightness(1.1);
        }

        /* Loading state styles */
        .payment-processing-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 24px 0;
        }

        .payment-spinner {
          width: 48px;
          height: 48px;
          border: 4px solid rgba(223, 183, 108, 0.1);
          border-top-color: #dfb76c;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        .payment-processing-state h4 {
          margin: 0 0 6px 0;
        }

        .payment-processing-state p {
          margin: 0;
          font-size: 0.85rem;
          color: hsl(var(--text-muted));
        }

        /* Success state styles */
        .payment-success-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px 0;
        }

        .payment-success-state h3 {
          margin: 20px 0 10px 0;
          color: #dfb76c;
        }

        .payment-success-state p {
          font-size: 0.9rem;
          color: hsl(var(--text-secondary));
          line-height: 1.6;
          margin: 0 0 24px 0;
        }

        .success-done-btn {
          width: 100%;
          justify-content: center;
          padding: 14px;
        }

        .animate-bounce {
          animation: bounce 1s infinite alternate;
        }

        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-8px); }
        }
      `}} />
    </div>
  );
}
