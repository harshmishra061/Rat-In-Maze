export class Maze {
  constructor(rows, cols, blocked) {
    this.rows = rows;
    this.cols = cols;
    this.grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    this._placeWalls(blocked);
    this._snapshot = this.grid.map(row => [...row]);
  }

  reset() {
    this.grid = this._snapshot.map(row => [...row]);
  }

  _placeWalls(count) {
    let placed = 0;
    const maxAttempts = this.rows * this.cols * 10;
    let attempts = 0;

    while (placed < count && attempts < maxAttempts) {
      attempts++;
      const r = Math.floor(Math.random() * this.rows);
      const c = Math.floor(Math.random() * this.cols);

      if ((r === 0 && c === 0) || (r === this.rows - 1 && c === this.cols - 1)) continue;

      if (this.grid[r][c] === 0) {
        this.grid[r][c] = 1;
        placed++;
      }
    }
  }
}
