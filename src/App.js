import React, { useState, useEffect } from 'react';
import './App.css';
import Tile from './Tile';
import Header from './Header';
import DifficultySelector from './DifficultySelector';
import {
  DIFFICULTIES,
  createGrid,
  addRandomTile,
  moveLeft, moveRight, moveUp, moveDown,
  checkGameOver,
} from './gameLogic';
 
// tile size per grid size, keeps the board roughly the same physical size
const TILE_SIZE = { 3: 100, 4: 80, 5: 64 };
 
function initGame(difficulty) {
  const { size } = DIFFICULTIES[difficulty];
  let g = createGrid(size);
  g = addRandomTile(g);
  g = addRandomTile(g);
  return g;
}
 
export default function App() {
  const [difficulty, setDifficulty] = useState('normal');
  const [grid,  setGrid]  = useState(() => initGame('normal'));
  const [score, setScore] = useState(0);
  const [best,  setBest]  = useState(0);
  const [time,  setTime]  = useState(0);
  const [over,  setOver]  = useState(false);
 
  useEffect(() => {
    const id = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
 
  useEffect(() => {
    function handleKey(e) {
      if (over) return;
      let result;
      if (e.key === 'ArrowLeft')  result = moveLeft(grid);
      if (e.key === 'ArrowRight') result = moveRight(grid);
      if (e.key === 'ArrowUp')    result = moveUp(grid);
      if (e.key === 'ArrowDown')  result = moveDown(grid);
      if (!result) return;
      e.preventDefault();
      if (result.moved) {
        const newGrid  = addRandomTile(result.grid);
        const newScore = score + result.score;
        setGrid(newGrid);
        setScore(newScore);
        setBest(b => Math.max(b, newScore));
        if (checkGameOver(newGrid)) setOver(true);
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [grid, score, over]);
 
  function newGame(diff = difficulty) {
    setDifficulty(diff);
    setGrid(initGame(diff));
    setScore(0);
    setTime(0);
    setOver(false);
    // best stays
  }
 
  const tileSize = TILE_SIZE[grid.length] || 80;
 
  return (
    <div className="app">
      <Header score={score} best={best} time={time} onNewGame={() => newGame()} />
      <DifficultySelector current={difficulty} onChange={d => newGame(d)} />
      <div
        className="board"
        style={{ gridTemplateColumns: `repeat(${grid.length}, ${tileSize}px)` }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => (
            // val in the key forces remount when tile changes, that's what triggers the animation
            <Tile key={`${r}-${c}-${val}`} value={val} size={tileSize} />
          ))
        )}
      </div>
      {over && <div className="game-over">Game Over</div>}
    </div>
  );
}