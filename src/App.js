import React, { useReducer, useEffect, useState } from 'react';
import './App.css';
import Tile from './Tile';
import Header from './Header';
import DifficultySelector from './DifficultySelector';
import HistoryPanel from './HistoryPanel';
import {
  DIFFICULTIES,
  MILESTONES,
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
  difficulty:   'normal',
  grid:         null,
  score:        0,
  best:         0,
  time:         0,
  status:       'playing',  // 'playing' / 'won' / 'over' / 'cap'
  prev:         null,
  undosLeft:    0,
  highestTile:  0,
  milestone:    null,       // toast message, auto-clears after 2.5s
};
 
function reducer(state, action) {
  switch (action.type) {
 
    case 'MOVE': {
      if (state.status !== 'playing') return state;
      const fns = { left: moveLeft, right: moveRight, up: moveUp, down: moveDown };
      const result = fns[action.direction]?.(state.grid);
      if (!result || !result.moved) return state;
 
      const newGrid     = addRandomTile(result.grid);
      const newScore    = state.score + result.score;
      const newBest     = Math.max(state.best, newScore);
      const newMaxTile  = Math.max(...newGrid.flat());
      const undoBonus   = Math.floor(newScore / 512) - Math.floor(state.score / 512);
 
      const { target, cap } = DIFFICULTIES[state.difficulty];
      const hasWon  = !state.continued && newGrid.some(row => row.some(v => v >= target));
      const hitCap  = cap && newMaxTile >= cap;
      const isOver  = checkGameOver(newGrid);
 
      // find milestone toast, only fires if game isn't ending this move
      let milestone = null;
      if (!hasWon && !hitCap && !isOver) {
        const modeMilestones = MILESTONES[state.difficulty] || {};
        for (const tileStr of Object.keys(modeMilestones).sort((a, b) => a - b)) {
          const t = Number(tileStr);
          if (t > state.highestTile && t <= newMaxTile) {
            milestone = modeMilestones[tileStr];
            break; // one at a time
          }
        }
      }
 
      return {
        ...state,
        grid:        newGrid,
        score:       newScore,
        best:        newBest,
        highestTile: Math.max(state.highestTile, newMaxTile),
        status:      hitCap ? 'cap' : hasWon ? 'won' : isOver ? 'over' : 'playing',
        prev:        { grid: state.grid, score: state.score },
        undosLeft:   state.undosLeft + undoBonus,
        milestone,
      };
    }
 
    case 'DISMISS_MILESTONE':
      return { ...state, milestone: null };
 
    case 'UNDO': {
      if (!state.prev || state.undosLeft <= 0) return state;
      return {
        ...state,
        grid:      state.prev.grid,
        score:     state.prev.score,
        status:    'playing',
        prev:      null,
        undosLeft: state.undosLeft - 1,
      };
    }
 
    case 'CONTINUE':
      return { ...state, status: 'playing', continued: true };
 
    case 'TICK':
      return { ...state, time: state.time + 1 };
 
    case 'NEW_GAME': {
      const diff = action.difficulty || state.difficulty;
      const grid = initGame(diff);
      return {
        ...initialState,
        difficulty:  diff,
        grid,
        highestTile: Math.max(...grid.flat()),
        best:        state.best,
      };
    }
 
    default:
      return state;
  }
}
 
export default function App() {
  const [state, dispatch] = useReducer(reducer, null, () => {
    const grid = initGame('normal');
    return {
      ...initialState,
      grid,
      highestTile: Math.max(...grid.flat()),
      best: parseInt(localStorage.getItem('2048-best') || '0'),
    };
  });
 
  // persist best score
  useEffect(() => {
    localStorage.setItem('2048-best', state.best);
  }, [state.best]);
 
  const [history, setHistory] = useState(() =>
    JSON.parse(localStorage.getItem('2048-history') || '[]')
  );
 
  // save game record when it ends
  useEffect(() => {
    if (!['won', 'over', 'cap'].includes(state.status)) return;
    // might save twice if you win and then hit cap, oh well
    const record = {
      timestamp: new Date().toLocaleString(),
      score:      state.score,
      time:       state.time,
      difficulty: state.difficulty,
      status:     state.status,
    };
    setHistory(prev => {
      const updated = [record, ...prev].slice(0, 20); // keep last 20
      localStorage.setItem('2048-history', JSON.stringify(updated));
      return updated;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status]);
 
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
 
  // auto-dismiss milestone toast after 2.5s
  useEffect(() => {
    if (!state.milestone) return;
    const id = setTimeout(() => dispatch({ type: 'DISMISS_MILESTONE' }), 2500);
    return () => clearTimeout(id);
  }, [state.milestone]);
 
  const { grid, score, best, time, status, undosLeft, difficulty, milestone } = state;
  const tileSize = TILE_SIZE[grid.length] || 80;
 
  return (
    <div className="app">
      <div className="main">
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
 
        {milestone && (
          <div className="milestone-toast">{milestone}</div>
        )}
 
        {status === 'won' && (
          <div className="overlay">
            <div className="overlay-box">
              {difficulty === 'expert' ? (
                <>
                  <p className="overlay-title">1024 on 3×3.</p>
                  <p className="overlay-sub">
                    Mathematically this happens about 1% of the time.<br />
                    You actually did it.
                  </p>
                  <p className="cap-credit">
                    <a href="https://github.com/ruihanchen" target="_blank" rel="noreferrer">
                      github.com/ruihanchen
                    </a>
                  </p>
                  <button onClick={() => dispatch({ type: 'NEW_GAME' })}>Play Again</button>
                </>
              ) : (
                <>
                  <p className="overlay-title">🎉 {DIFFICULTIES[difficulty].target}!</p>
                  <p className="overlay-sub">Keep going for a higher score?</p>
                  <div className="overlay-btns">
                    <button onClick={() => dispatch({ type: 'CONTINUE' })}>Keep Going</button>
                    <button onClick={() => dispatch({ type: 'NEW_GAME' })}>New Game</button>
                  </div>
                </>
              )}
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
 
        {status === 'cap' && (
          <div className="overlay">
            <div className="overlay-box">
              <p className="overlay-title">You've actually broken this game.</p>
              <p className="overlay-sub">I didn't build it for someone like you.</p>
              <p className="overlay-sub">If you want a harder challenge, come find me:</p>
              <p className="cap-credit">
                <a href="https://github.com/ruihanchen" target="_blank" rel="noreferrer">
                  github.com/ruihanchen
                </a>
              </p>
              <button onClick={() => dispatch({ type: 'NEW_GAME' })}>New Game</button>
            </div>
          </div>
        )}
      </div>
 
      <HistoryPanel history={history} />
    </div>
  );
}