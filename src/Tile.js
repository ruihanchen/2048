import React from 'react';
import './Tile.css';
 
export default function Tile({ value, size }) {
  return (
    <div
      className={`tile${value ? ` tile-${value}` : ''}`}
      style={{ width: size, height: size }}
    >
      {value || ''}
    </div>
  );
}