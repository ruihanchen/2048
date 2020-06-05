import React, { useState, useEffect } from 'react';
import './App.css';
import Tile from './Tile';
import Header from './Header';
 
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
  // 90% chance of 2, 10% chance of 4 - same as the original game
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}
 
// merge one row leftward, returns merged row + points scored
function mergeRow(row) {
  const tiles = row.filter(v => v !== 0);
  const result = [];
  let score = 0;
  let i = 0;
  while (i < tiles.length) {
    if (i + 1 < tiles.length && tiles[i] === tiles[i + 1]) {
      result.push(tiles[i] * 2);
      score += tiles[i] * 2;
      i += 2;
    } else {
      result.push(tiles[i]);
      i++;
    }
  }
  while (result.length < SIZE) result.push(0);
  return { row: result, score };
}
 
function moveLeft(grid) {
  let score = 0;
  const next = grid.map(row => {
    const { row: merged, score: s } = mergeRow(row);
    score += s;
    return merged;
  });
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}
 
function moveRight(grid) {
  let score = 0;
  const next = grid.map(row => {
    const { row: merged, score: s } = mergeRow([...row].reverse());
    score += s;
    return merged.reverse();
  });
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}
 
function transpose(grid) {
  return grid[0].map((_, c) => grid.map(row => row[c]));
}
 
function moveUp(grid) {
  const { grid: merged, score } = moveLeft(transpose(grid));
  const next = transpose(merged);
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}
 
function moveDown(grid) {
  const { grid: merged, score } = moveRight(transpose(grid));
  const next = transpose(merged);
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}
 
function initGame() {
  let g = createGrid();
  g = addRandomTile(g);
  g = addRandomTile(g);
  return g;
}
 
export default function App() {
  const [grid, setGrid] = useState(() => initGame());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [time, setTime] = useState(0);
 
  // tick every second
  useEffect(() => {
    const id = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
 
  useEffect(() => {
    function handleKey(e) {
      let result;
      if (e.key === 'ArrowLeft')  result = moveLeft(grid);
      if (e.key === 'ArrowRight') result = moveRight(grid);
      if (e.key === 'ArrowUp')    result = moveUp(grid);
      if (e.key === 'ArrowDown')  result = moveDown(grid);
      if (!result) return;
      e.preventDefault();
      if (result.moved) {
        const newScore = score + result.score;
        setGrid(addRandomTile(result.grid));
        setScore(newScore);
        setBest(b => Math.max(b, newScore));
      }
    }
    window.addEventListener('keydown', handleKey);
    // have to return cleanup or the listener stacks up on every render
    return () => window.removeEventListener('keydown', handleKey);
  }, [grid, score]);
 
  function newGame() {
    setGrid(initGame());
    setScore(0);
    setTime(0);
    // best stays, that's the whole point
  }
 
  return (
    <div className="app">
      <Header score={score} best={best} time={time} onNewGame={newGame} />
      <div className="board">
        {grid.map((row, r) =>
          row.map((val, c) => (
            // val in the key forces remount when tile changes, that's what triggers the animation
            <Tile key={`${r}-${c}-${val}`} value={val} />
          ))
        )}
      </div>
    </div>
  );
}