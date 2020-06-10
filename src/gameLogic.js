// pulled this out of App.js because SIZE was hardcoded as 4 in too many places
// adding difficulty meant changing it everywhere which was a mess

export const DIFFICULTIES = {
  easy:   { size: 5, target: 2048, label: 'Easy'   },
  normal: { size: 4, target: 2048, label: 'Normal'  },
  hard:   { size: 4, target: 4096, label: 'Hard'    },
  // 3x3 is mathematically brutal, researched it, 1024 is realistic max
  expert: { size: 3, target: 1024, label: 'Expert'  },
};

export function createGrid(size) {
  return Array(size).fill(null).map(() => Array(size).fill(0));
}

export function addRandomTile(grid) {
  const empty = [];
  grid.forEach((row, r) =>
    row.forEach((val, c) => {
      if (val === 0) empty.push([r, c]);
    })
  );
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = grid.map(row => [...row]);
  // 90% chance of 2, 10% chance of 4
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

// uses row.length so it works for any grid size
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
  while (result.length < row.length) result.push(0);
  return { row: result, score };
}

export function moveLeft(grid) {
  let score = 0;
  const next = grid.map(row => {
    const { row: merged, score: s } = mergeRow(row);
    score += s;
    return merged;
  });
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}

export function moveRight(grid) {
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

export function moveUp(grid) {
  const { grid: merged, score } = moveLeft(transpose(grid));
  const next = transpose(merged);
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}

export function moveDown(grid) {
  const { grid: merged, score } = moveRight(transpose(grid));
  const next = transpose(merged);
  const moved = grid.some((row, r) => row.some((v, c) => v !== next[r][c]));
  return { grid: next, moved, score };
}

export function checkGameOver(grid) {
  const size = grid.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) return false;
      if (c + 1 < size && grid[r][c] === grid[r][c + 1]) return false;
      if (r + 1 < size && grid[r][c] === grid[r + 1][c]) return false;
    }
  }
  return true;
}
