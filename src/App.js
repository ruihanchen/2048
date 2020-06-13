import React, { useReducer, useEffect } from 'react';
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
 
const TILE_SIZE = { 3: 100, 4: 80, 5: 64 };
 
function initGame(difficulty) {
  const { size } = DIFFICULTIES[difficulty];
  let g = createGrid(size);
  g = addRandomTile(g);
  g = addRandomTile(g);
  return g;
}
 
// switched to useReducer, too many states changing together,
// and undo + win logic makes individual useStates really messy
const initialState = {
  difficulty: 'normal',
  grid: null,         // filled by the lazy initializer below
  score: 0,
  best: 0,
  time: 0,
  status: 'playing',  // 'playing' / 'won' / 'over'
  prev: null,         // { grid, score } snapshot before last move, for undo
  undosLeft: 0,
};
 
function reducer(state, action) {
  switch (action.type) {
 
    case 'MOVE': {
      if (state.status !== 'playing') return state;
      const fns = { left: moveLeft, right: moveRight, up: moveUp, down: moveDown };
      const result = fns[action.direction]?.(state.grid);
      if (!result || !result.moved) return state;
 
      const newGrid  = addRandomTile(result.grid);
      const newScore = state.score + result.score;
      const newBest  = Math.max(state.best, newScore);
 
      // earn an undo every 512 points, feels fair without being too generous
      const undoBonus = Math.floor(newScore / 512) - Math.floor(state.score / 512);
 
      const { target } = DIFFICULTIES[state.difficulty];
      // don't re-trigger win if they already continued past it
      const hasWon = !state.continued && newGrid.some(row => row.some(v => v >= target));
      const isOver = checkGameOver(newGrid);
 
      return {
        ...state,
        grid: newGrid,
        score: newScore,
        best: newBest,
        status: hasWon ? 'won' : isOver ? 'over' : 'playing',
        prev: { grid: state.grid, score: state.score },
        undosLeft: state.undosLeft + undoBonus,
      };
    }
 
    case 'UNDO': {
      if (!state.prev || state.undosLeft <= 0) return state;
      return {
        ...state,
        grid: state.prev.grid,
        score: state.prev.score,
        status: 'playing',
        prev: null,
        undosLeft: state.undosLeft - 1,
      };
    }
 
    case 'CONTINUE':
      return { ...state, status: 'playing', continued: true };
 
    case 'TICK':
      return { ...state, time: state.time + 1 };
 
    case 'NEW_GAME': {
      const diff = action.difficulty || state.difficulty;
      return {
        ...initialState,
        difficulty: diff,
        grid: initGame(diff),
        best: state.best,
      };
    }
 
    default:
      return state;
  }
}
 
export default function App() {
  // third arg is a lazy initializer so localStorage only runs once on mount
  const [state, dispatch] = useReducer(reducer, null, () => ({
    ...initialState,
    grid: initGame('normal'),
    best: parseInt(localStorage.getItem('2048-best') || '0'),
  }));
 
  // persist best score
  useEffect(() => {
    localStorage.setItem('2048-best', state.best);
  }, [state.best]);
 
  // timer stops when game ends
  useEffect(() => {
    if (state.status !== 'playing') return;
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.status]);
 
  useEffect(() => {
    function handleKey(e) {
      const dirs = {
        ArrowLeft: 'left', ArrowRight: 'right',
        ArrowUp: 'up',    ArrowDown: 'down',
      };
      if (!dirs[e.key]) return;
      e.preventDefault();
      dispatch({ type: 'MOVE', direction: dirs[e.key] });
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []); // dispatch is stable so no deps needed here
 
  const { grid, score, best, time, status, undosLeft, difficulty } = state;
  const tileSize = TILE_SIZE[grid.length] || 80;
 
  return (
    <div className="app">
      <Header
        score={score} best={best} time={time}
        onNewGame={() => dispatch({ type: 'NEW_GAME' })}
      />
      <DifficultySelector
        current={difficulty}
        onChange={d => dispatch({ type: 'NEW_GAME', difficulty: d })}
      />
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
 
      {undosLeft > 0 && (
        <button className="undo-btn" onClick={() => dispatch({ type: 'UNDO' })}>
          ↩ Undo ({undosLeft})
        </button>
      )}
 
      {status === 'won' && (
        <div className="overlay">
          <div className="overlay-box">
            <p className="overlay-title">🎉 {DIFFICULTIES[difficulty].target}!</p>
            <p className="overlay-sub">Keep going for a higher score?</p>
            <div className="overlay-btns">
              <button onClick={() => dispatch({ type: 'CONTINUE' })}>Keep Going</button>
              <button onClick={() => dispatch({ type: 'NEW_GAME' })}>New Game</button>
            </div>
          </div>
        </div>
      )}
 
      {status === 'over' && (
        <div className="overlay">
          <div className="overlay-box">
            <p className="overlay-title">Game Over</p>
            <p className="overlay-sub">Final score: {score}</p>
            <button onClick={() => dispatch({ type: 'NEW_GAME' })}>Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
}