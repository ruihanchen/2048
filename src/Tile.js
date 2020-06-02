import React from 'react';
import './Tile.css';

export default function Tile({ value }) {
  return (
    <div className={`tile${value ? ` tile-${value}` : ''}`}>
      {value || ''}
    </div>
  );
}
