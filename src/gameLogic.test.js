import { moveLeft, moveRight, moveUp, moveDown, checkGameOver } from './gameLogic';

// sanity checks for game logic
// mostly testing things I got wrong or wasn't sure about at some point

test('moveLeft merges matching tiles', () => {
  const grid = [
    [2, 2, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const { grid: result, score } = moveLeft(grid);
  expect(result[0]).toEqual([4, 0, 0, 0]);
  expect(score).toBe(4);
});

test('moveLeft only merges once per tile per move', () => {
  // [2,2,2,0] should become [4,2,0,0], not [4,0,0,0]
  // two 2s merge into 4, the third 2 can't merge again in the same move
  const grid = [
    [2, 2, 2, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const { grid: result } = moveLeft(grid);
  expect(result[0]).toEqual([4, 2, 0, 0]);
});

test('moveLeft returns moved=false when nothing changes', () => {
  const grid = [
    [2, 4, 8, 16],
    [0, 0, 0,  0],
    [0, 0, 0,  0],
    [0, 0, 0,  0],
  ];
  const { moved } = moveLeft(grid);
  expect(moved).toBe(false);
});

test('moveRight merges in the right direction', () => {
  const grid = [
    [0, 0, 2, 2],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const { grid: result } = moveRight(grid);
  expect(result[0]).toEqual([0, 0, 0, 4]);
});

test('moveUp merges correctly (had a transpose bug here before)', () => {
  const grid = [
    [2, 0, 0, 0],
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ];
  const { grid: result, score } = moveUp(grid);
  expect(result[0][0]).toBe(4);
  expect(result[1][0]).toBe(0);
  expect(score).toBe(4);
});

test('moveDown merges to the bottom', () => {
  const grid = [
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [2, 0, 0, 0],
    [2, 0, 0, 0],
  ];
  const { grid: result } = moveDown(grid);
  expect(result[3][0]).toBe(4);
  expect(result[2][0]).toBe(0);
});

test('checkGameOver returns false when empty cell exists', () => {
  const grid = [
    [2,  4,  8, 16],
    [32, 64, 0, 128],
    [2,  4,  8,  16],
    [32, 64, 128, 256],
  ];
  expect(checkGameOver(grid)).toBe(false);
});

test('checkGameOver returns false when adjacent merge is possible', () => {
  const grid = [
    [2,  4,  8,  16],
    [32, 64, 128, 2],
    [2,  4,  8,  16],
    [32, 64, 128, 16], // bottom-right 16 matches row above
  ];
  expect(checkGameOver(grid)).toBe(false);
});

test('checkGameOver returns true when no moves left', () => {
  // checkerboard of different values, no adjacent matches, no empty cells
  const grid = [
    [2,  4,  2,  4],
    [4,  2,  4,  2],
    [2,  4,  2,  4],
    [4,  2,  4,  2],
  ];
  expect(checkGameOver(grid)).toBe(true);
});
