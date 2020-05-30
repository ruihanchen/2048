import React, { useState, useEffect } from 'react';
import './App.css';
 
const SIZE = 4;
 
function createGrid() {
  return Array(SIZE).fill(null).map(() => Array(SIZE).fill(0));
}
 
function addRandomTile(grid) {
  const empty = [];
  grid.forEach((row, r) =>
    row.forEach((val, c) => {
      if (val === 0) empty.push([r, c]);
    })
  );
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map(row => [...row]);
  // 90% chance of 2, 10% chance of 4 (same as the original game)
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}
 
// merge one row leftward, same idea as tilt() in cs61b
function mergeRow(row) {
  const tiles = row.filter(v => v !== 0);
  const result = [];
  let i = 0;
  while (i < tiles.length) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      result.push(tiles[i] * 2);
      i += 2;
    } else {
      result.push(tiles[i]);
      i++;
    }
  }
  while (result.length < SIZE) result.push(0);
  return result;
}
 
function moveLeft(grid) {
  const next = grid.map(row => mergeRow(row));
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved };
}
 
function moveRight(grid) {
  const next = grid.map(row => mergeRow([...row].reverse()).reverse());
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved };
}
 
// transpose so we can reuse left/right for up/down
function transpose(grid) {
  return grid[0].map((_, c) => grid.map(row => row[c]));
}
 
function moveUp(grid) {
  const { grid: moved } = moveLeft(transpose(grid));
  return { grid: transpose(moved), moved: true }; // TODO: check moved properly
}
 
function moveDown(grid) {
  const { grid: moved } = moveRight(transpose(grid));
  return { grid: transpose(moved), moved: true };
}
 
function initGame() {
  let g = createGrid();
  g = addRandomTile(g);
  g = addRandomTile(g);
  return g;
}
 
export default function App() {
  const [grid, setGrid] = useState(() => initGame());
 
  useEffect(() => {
    function handleKey(e) {
      let result;
      if (e.key === 'ArrowLeft')  result = moveLeft(grid);
      if (e.key === 'ArrowRight') result = moveRight(grid);
      if (e.key === 'ArrowUp')    result = moveUp(grid);
      if (e.key === 'ArrowDown')  result = moveDown(grid);
      if (!result) return;
      e.preventDefault();
      if (result.moved) setGrid(addRandomTile(result.grid));
    }
    window.addEventListener('keydown', handleKey);
    // have to return cleanup or the listener stacks up on every render
    return () => window.removeEventListener('keydown', handleKey);
  }, [grid]);
 
  return (
    <div className="app">
      <h1>2048</h1>
      <div className="board">
        {grid.map((row, r) =>
          row.map((val, c) => (
            <div key={`${r}-${c}`} className="tile">
              {val || ''}
            </div>
          ))
        )}
      </div>
    </div>
  );
}