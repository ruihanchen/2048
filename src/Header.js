import React from 'react';
import './Header.css';

export default function Header({ score, best, time, onNewGame }) {
  // pad seconds so it shows 0:05 not 0:5
  const timeStr = `${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}`;

  return (
    <div className="header">
      <h1>2048</h1>
      <div className="header-stats">
        <div className="stat-box">
          <div className="stat-label">SCORE</div>
          <div className="stat-value">{score}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">BEST</div>
          <div className="stat-value">{best}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">TIME</div>
          <div className="stat-value">{timeStr}</div>
        </div>
        <button className="new-game-btn" onClick={onNewGame}>New Game</button>
      </div>
    </div>
  );
}
