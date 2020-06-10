import React from 'react';
import { DIFFICULTIES } from './gameLogic';
import './DifficultySelector.css';

export default function DifficultySelector({ current, onChange }) {
  return (
    <div className="difficulty-selector">
      {Object.entries(DIFFICULTIES).map(([key, { label }]) => (
        <button
          key={key}
          className={`diff-btn${current === key ? ' active' : ''}`}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
