const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const DIRECTIONS = [[1, 0], [0, -1], [-1, 0], [0, 1]];
const ARROWS     = ['↓', '←', '↑', '→'];

export class Solver {
  constructor(app) {
    this.app     = app;
    this.paused  = false;
    this.aborted = false;
  }

  pause()  { this.paused = true;  }
  resume() { this.paused = false; }
  abort()  { this.aborted = true; this.paused = false; }
  reset() { this.paused = false; this.aborted = false; }

  async _waitIfPaused() {
    while (this.paused) {
      await delay(100);
    }
  }

  async solve(r, c) {
    if (this.aborted) return false;

    await this._waitIfPaused();
    if (this.aborted) return false;

    const { rows, cols, grid } = this.app.maze;

    if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] === 2 || grid[r][c] === 1) return false;

    grid[r][c] = 2;

    if (r === rows - 1 && c === cols - 1) {
      return true;
    }

    this.app.paint(r, c, 'rat');

    for (let i = 0; i < DIRECTIONS.length; i++) {
      if (this.aborted) return false;

      const [dr, dc] = DIRECTIONS[i];
      const nr = r + dr, nc = c + dc;

      this.app.setArrow(r, c, ARROWS[i]);
      await delay(2000);


      if (await this.solve(nr, nc)) {
        if (this.aborted) return false;
        this.app.paint(r, c, 'path');
        return true;
      }
    }

    if (this.aborted) return false;

    this.app.setArrow(r, c, '');
    this.app.paint(r, c, 'visited');
    await delay(2000);

    return false;
  }
}
