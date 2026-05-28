import React, { useState } from 'react';
import { Trophy, Globe, MapPin, ArrowLeft, Search, ShieldCheck } from 'lucide-react';

const INITIAL_LEADERBOARD = [
  { rank: 1, name: 'Данияр Сабитов', city: 'Алматы', mmr: 2150, wins: 142, losses: 38 },
  { rank: 2, name: 'Аружан Кенжебай', city: 'Астана', mmr: 2020, wins: 110, losses: 29 },
  { rank: 3, name: 'Alex Mercer', city: 'Нью-Йорк', mmr: 1980, wins: 154, losses: 56 },
  { rank: 4, name: 'Бекзат Омаров', city: 'Алматы', mmr: 1890, wins: 95, losses: 31 },
  { rank: 5, name: 'Yuki Tanaka', city: 'Токио', mmr: 1840, wins: 88, losses: 27 },
  { rank: 6, name: 'Айдос Серик', city: 'Шымкент', mmr: 1750, wins: 76, losses: 34 },
  { rank: 7, name: 'Мадина Асанова', city: 'Караганда', mmr: 1690, wins: 62, losses: 21 },
  { rank: 8, name: 'David Miller', city: 'Лондон', mmr: 1610, wins: 78, losses: 43 },
  { rank: 9, name: 'Руслан Ахметов', city: 'Алматы', mmr: 1540, wins: 55, losses: 28 },
  { rank: 10, name: 'Ерасыл Болат', city: 'Астана', mmr: 1480, wins: 49, losses: 22 }
];

export default function Leaderboard({ playerProfile, setViewTab }) {
  const [activeCityFilter, setActiveCityFilter] = useState('Все города');
  const [searchQuery, setSearchQuery] = useState('');

  // Include current user into leaderboard calculation
  const getLeaderboardData = () => {
    let list = [...INITIAL_LEADERBOARD];
    
    // Check if user is already in initial list, otherwise add
    const pName = playerProfile?.name || 'Игрок';
    const userIndex = list.findIndex(p => p.name.toLowerCase() === pName.toLowerCase());
    if (userIndex === -1) {
      list.push({
        rank: 99, // Will be recalculated
        name: pName,
        city: playerProfile?.city || 'Алматы',
        mmr: playerProfile?.mmr ?? 1000,
        wins: Math.round((playerProfile?.mmr ?? 1000) / 20), // mock wins
        losses: Math.round((playerProfile?.coins ?? 200) / 30) // mock losses
      });
    } else {
      // Update user MMR in list
      list[userIndex].mmr = playerProfile?.mmr ?? 1000;
    }

    // Sort by MMR
    list.sort((a, b) => b.mmr - a.mmr);

    // Recalculate Ranks
    list = list.map((player, idx) => ({
      ...player,
      rank: idx + 1
    }));

    // Filter by City
    if (activeCityFilter !== 'Все города') {
      list = list.filter(p => p.city === activeCityFilter);
      // Re-index ranks relative to filtered
      list = list.map((player, idx) => ({
        ...player,
        rank: idx + 1
      }));
    }

    // Filter by search query
    if (searchQuery.trim()) {
      list = list.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return list;
  };

  const currentLeaderboard = getLeaderboardData();

  return (
    <div className="leaderboard-container">
      {/* Header */}
      <div className="leaderboard-header">
        <button className="btn-secondary" onClick={() => setViewTab('menu')}>
          <ArrowLeft size={16} /> Назад
        </button>
        <h2><Trophy size={24} className="text-gold" /> Глобальный Лидерборд</h2>
        <div style={{ width: 80 }}></div> {/* spacer */}
      </div>

      {/* Tabs / Filters */}
      <div className="leaderboard-filters-bar glass-panel">
        <div className="city-filters">
          {['Все города', 'Алматы', 'Астана', 'Шымкент', 'Караганда', 'Токио', 'Нью-Йорк', 'Лондон'].map(city => (
            <button
              key={city}
              className={`city-filter-btn ${activeCityFilter === city ? 'active' : ''}`}
              onClick={() => setActiveCityFilter(city)}
            >
              {city === 'Все города' ? <Globe size={14} /> : <MapPin size={14} />}
              {city}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Поиск игрока..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Ranking List */}
      <div className="leaderboard-list glass-panel glow-neon-card">
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Ранг</th>
              <th>Игрок</th>
              <th>Город</th>
              <th>Рейтинг MMR</th>
              <th>Игры (В / П)</th>
              <th>Винрейт</th>
            </tr>
          </thead>
          <tbody>
            {currentLeaderboard.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: 'hsl(var(--text-muted))' }}>
                  Никто не найден в этом регионе
                </td>
              </tr>
            ) : (
              currentLeaderboard.map((player) => {
                const isCurrentUser = player.name.toLowerCase() === (playerProfile?.name || 'Игрок').toLowerCase();
                const totalGames = player.wins + player.losses;
                const winRate = totalGames > 0 ? Math.round((player.wins / totalGames) * 100) : 0;

                return (
                  <tr key={player.name} className={isCurrentUser ? 'current-user-row' : ''}>
                    <td className="rank-cell">
                      {player.rank === 1 && <span className="rank-badge gold-rank">🥇</span>}
                      {player.rank === 2 && <span className="rank-badge silver-rank">🥈</span>}
                      {player.rank === 3 && <span className="rank-badge bronze-rank">🥉</span>}
                      {player.rank > 3 && <span className="rank-number">#{player.rank}</span>}
                    </td>
                    <td className="name-cell">
                      <div className="player-name-container">
                        <strong>{player.name}</strong>
                        {isCurrentUser && <span className="badge-you">ВЫ</span>}
                        {player.mmr > 1900 && <ShieldCheck size={16} className="text-cyan ml-2" title="Проверенный Гроссмейстер" />}
                      </div>
                    </td>
                    <td>
                      <span className="city-cell">
                        <MapPin size={12} style={{ marginRight: 4, opacity: 0.7 }} />
                        {player.city}
                      </span>
                    </td>
                    <td>
                      <span className="mmr-points">{player.mmr} MMR</span>
                    </td>
                    <td>
                      <span className="games-cell">{player.wins} W / {player.losses} L</span>
                    </td>
                    <td>
                      <div className="winrate-container">
                        <div className="winrate-bar-track">
                          <div className="winrate-bar-fill" style={{ width: `${winRate}%` }}></div>
                        </div>
                        <span className="winrate-text">{winRate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .leaderboard-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
          animation: fadeIn 0.4s ease-out;
        }

        .leaderboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          padding-bottom: 16px;
        }

        .leaderboard-header h2 {
          margin: 0;
          font-size: 1.6rem;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .text-gold { color: hsl(var(--accent-gold)); }

        .leaderboard-filters-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 20px;
          gap: 20px;
        }

        @media (max-width: 900px) {
          .leaderboard-filters-bar {
            flex-direction: column;
            align-items: stretch;
          }
        }

        .city-filters {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding-bottom: 4px;
        }

        .city-filter-btn {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 20px;
          padding: 6px 12px;
          font-size: 0.8rem;
          font-weight: 600;
          color: hsl(var(--text-secondary));
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .city-filter-btn:hover {
          background: rgba(255, 255, 255, 0.07);
          color: white;
        }

        .city-filter-btn.active {
          background: hsl(var(--accent-cyan) / 0.15);
          border-color: hsl(var(--accent-cyan));
          color: white;
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          color: hsl(var(--text-muted));
          pointer-events: none;
        }

        .search-box input {
          background: rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          color: white;
          padding: 8px 12px 8px 36px;
          font-size: 0.85rem;
          outline: none;
          min-width: 200px;
        }

        .search-box input:focus {
          border-color: hsl(var(--accent-cyan));
        }

        .leaderboard-list {
          padding: 16px;
        }

        .leaderboard-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .leaderboard-table th {
          color: hsl(var(--text-muted));
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 12px 16px;
          border-bottom: 2px solid rgba(255, 255, 255, 0.05);
        }

        .leaderboard-table td {
          padding: 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
          font-size: 0.95rem;
        }

        .current-user-row {
          background: hsl(var(--accent-neon) / 0.06);
        }

        .current-user-row td {
          border-bottom-color: hsl(var(--accent-neon) / 0.2);
        }

        .rank-cell {
          font-weight: 700;
        }

        .rank-badge {
          font-size: 1.4rem;
        }

        .rank-number {
          font-family: 'Space Grotesk', sans-serif;
          color: hsl(var(--text-muted));
        }

        .player-name-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .badge-you {
          background: hsl(var(--accent-neon));
          color: white;
          font-size: 0.65rem;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .city-cell {
          display: inline-flex;
          align-items: center;
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
        }

        .mmr-points {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 700;
          color: hsl(var(--accent-cyan));
        }

        .games-cell {
          font-size: 0.85rem;
          color: hsl(var(--text-secondary));
        }

        .winrate-container {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .winrate-bar-track {
          width: 60px;
          height: 6px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 3px;
          overflow: hidden;
        }

        .winrate-bar-fill {
          height: 100%;
          background: hsl(var(--accent-green));
        }

        .winrate-text {
          font-size: 0.8rem;
          font-weight: 600;
          font-family: 'Space Grotesk', sans-serif;
        }

        .ml-2 { margin-left: 8px; }
      `}} />
    </div>
  );
}
