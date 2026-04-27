const screens = {
  intro: document.getElementById("introScreen"),
  game: document.getElementById("gameScreen"),
  win: document.getElementById("winScreen"),
  final: document.getElementById("finalScreen"),
};

const board = document.getElementById("board");
const moveCount = document.getElementById("moveCount");

const map = [
  "#######",
  "#S..#E#",
  "#.#...#",
  "#.#.#.#",
  "#...#.#",
  "###...#",
  "#######",
];

const directions = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

let player = { row: 1, col: 1 };
let moves = 0;
let touchStart = null;

function showScreen(name) {
  Object.values(screens).forEach((screen) => screen.classList.add("hidden"));
  screens[name].classList.remove("hidden");
}

function renderBoard() {
  board.innerHTML = "";

  map.forEach((row, rowIndex) => {
    [...row].forEach((cell, colIndex) => {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.setAttribute("role", "gridcell");

      if (cell === "#") {
        tile.classList.add("wall");
        tile.textContent = "♡";
      }

      if (cell === "E") {
        tile.classList.add("exit");
        tile.textContent = "🚪";
      }

      if (player.row === rowIndex && player.col === colIndex) {
        tile.classList.add("player");
        tile.textContent = "🐱";
      }

      board.appendChild(tile);
    });
  });

  moveCount.textContent = moves;
}

function resetGame() {
  player = { row: 1, col: 1 };
  moves = 0;
  renderBoard();
}

function movePlayer(direction) {
  const delta = directions[direction];
  if (!delta || screens.game.classList.contains("hidden")) return;

  const next = {
    row: player.row + delta.row,
    col: player.col + delta.col,
  };

  const nextCell = map[next.row]?.[next.col];
  if (!nextCell || nextCell === "#") return;

  player = next;
  moves += 1;
  renderBoard();

  if (nextCell === "E") {
    window.setTimeout(() => showScreen("win"), 220);
  }
}

document.getElementById("startButton").addEventListener("click", () => {
  resetGame();
  showScreen("game");
});

document.getElementById("nextButton").addEventListener("click", () => {
  showScreen("final");
});

document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("click", () => movePlayer(button.dataset.move));
});

board.addEventListener(
  "touchstart",
  (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  },
  { passive: true },
);

board.addEventListener(
  "touchend",
  (event) => {
    if (!touchStart) return;

    const touch = event.changedTouches[0];
    const diffX = touch.clientX - touchStart.x;
    const diffY = touch.clientY - touchStart.y;
    const absX = Math.abs(diffX);
    const absY = Math.abs(diffY);
    touchStart = null;

    if (Math.max(absX, absY) < 28) return;

    if (absX > absY) {
      movePlayer(diffX < 0 ? "left" : "right");
      return;
    }

    movePlayer(diffY < 0 ? "up" : "down");
  },
  { passive: true },
);

window.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    s: "down",
    a: "left",
    d: "right",
  };

  const direction = keyMap[event.key];
  if (!direction) return;

  event.preventDefault();
  movePlayer(direction);
});

renderBoard();
