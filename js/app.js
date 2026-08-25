import { Maze }   from './maze.js';
import { Solver } from './solver.js';

export class App {
  constructor() {
    this.maze   = null;
    this.solver = new Solver(this);

    this._cacheDOM();
    this._bindEvents();
    this.generate();
  }

  _cacheDOM() {
    this.mazeEl      = document.getElementById('maze');
    this.messageEl   = document.getElementById('message');
    this.inputRows   = document.getElementById('inputRows');
    this.inputCols   = document.getElementById('inputCols');
    this.inputBlocks = document.getElementById('inputBlocks');
    this.btnStart    = document.getElementById('btnStart');
    this.btnPause    = document.getElementById('btnPause');
    this.btnRestart  = document.getElementById('btnRestart');
    this.btnGenerate = document.getElementById('btnGenerate');
  }

  _bindEvents() {
    this.btnGenerate.onclick = () => this.generate();
    this.btnStart.onclick    = () => this.start();
    this.btnPause.onclick    = () => this.togglePause();
    this.btnRestart.onclick  = () => this.restart();
  }

  generate() {

    const rows = Math.max(2, parseInt(this.inputRows.value,   10) || 8);
    const cols = Math.max(2, parseInt(this.inputCols.value,   10) || 8);

    const maxBlocked = rows * cols - 2; 
    const blocked    = Math.min(maxBlocked, Math.max(0, parseInt(this.inputBlocks.value, 10) || 0));

    this.inputRows.value = rows;
    this.inputCols.value = cols;
    this.inputBlocks.value = blocked;

    this.maze = new Maze(rows, cols, blocked);
    this._render();
    this._setMessage('');
    this._setControls({ running: false });
  }

  restart() {
    this.solver.abort();
    this.maze.reset();
    this._render();
    this._setMessage('');
    this._setControls({
      running: false
    });
  }

  async start() {
    this.solver.reset();
    this.maze.reset();
    this._render();
    this._setMessage('');
    this._setControls({
      running: true
    });

    const found = await this.solver.solve(0, 0);

    if (this.solver.aborted) return;

    this._setMessage(
      found
        ? 'Victory! The rat found the path.'
        : 'No path exists. Try reducing blocked nodes.',
      !found
    );

    this._setControls({ running: false });
  }

  togglePause() {
    if (this.solver.paused) {
      this.solver.resume();
      this.btnPause.textContent = '⏸ Pause';
    } else {
      this.solver.pause();
      this.btnPause.textContent = '▶ Resume';
    }
  }

  paint(r, c, cls) {
    const cell = document.getElementById(`cell-${r}-${c}`);
    if (!cell) return;
    cell.className = `cell ${cls}`;
  }

  setArrow(r, c, arrow) {
    const cell = document.getElementById(`cell-${r}-${c}`);
    if (!cell) return;
    cell.dataset.arrow = arrow;
  }

  _render() {
    const { rows, cols, grid } = this.maze;

    this.mazeEl.innerHTML = '';

    for (let r = 0; r < rows; r++) {
      const row = document.createElement('div');
      row.className = 'row';

      for (let c = 0; c < cols; c++) {
        const cell = document.createElement('div');
        cell.id = `cell-${r}-${c}`;
        cell.className = 'cell';

        if (grid[r][c] === 1) cell.classList.add('wall');
        if (r === 0 && c === 0) cell.classList.add('start');
        if (r === rows - 1 && c === cols - 1) cell.classList.add('end');

        row.appendChild(cell);
      }

      this.mazeEl.appendChild(row);
    }
  }

  _setMessage(text, isError = false) {
    this.messageEl.textContent = text;
    this.messageEl.className   = isError ? 'no-path' : '';
  }

  _setControls({ running }) {
    this.btnStart.disabled    = running;
    this.btnGenerate.disabled = running;
    this.btnPause.disabled    = !running;
    if (!running) this.btnPause.textContent = '⏸ Pause';
  }
}
