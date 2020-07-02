import React from 'react';
import './HistoryPanel.css';
import { useGame } from './GameContext';
 
function formatTime(secs) {
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}
 
const STATUS_ICON = { won: '🏆', cap: '🔥', over: '💀' };
 
export default function HistoryPanel() {
  const { history } = useGame();
  if (history.length === 0) return null;
 
  return (
    <div className="history-panel">
      <h3>Recent Games</h3>
      <div className="history-list">
        {history.map((rec, i) => (
          <div key={i} className="history-item">
            <div className="history-meta">
              <span className="history-diff">{rec.difficulty}</span>
              <span>{STATUS_ICON[rec.status] || '?'}</span>
            </div>
            <div className="history-score">{rec.score.toLocaleString()}</div>
            <div className="history-time">{formatTime(rec.time)}</div>
            <div className="history-ts">{rec.timestamp}</div>
          </div>
        ))}
      </div>
    </div>
  );
}