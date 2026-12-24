const cells = document.querySelectorAll(".cell");
const game = document.getElementById("game");
const boardEl = document.getElementById("board");

const turnDisplay = document.getElementById("turn");
const message = document.getElementById("message");
const scoreXDisplay = document.getElementById("scoreX");
const scoreODisplay = document.getElementById("scoreO");
const roundDisplay = document.getElementById("round");
const themeName = document.getElementById("themeName");
const winnerLine = document.getElementById("winnerLine");

let board = Array(9).fill("");
let currentPlayer = "X";
let gameOver = false;
let computerMode = false;

let scoreX = 0;
let scoreO = 0;
let round = 1;
let themeIndex = 0;
let nextRoundTimer = null;
let lastWinPattern = null;

const themes = [
    ["theme-neon", "NEON ARENA"],
    ["theme-white", "CLEAN 3D"],
    ["theme-wood", "WOODLAND"],
    ["theme-purple", "PURPLE PRO"],
    ["theme-space", "SPACE QUEST"],
    ["theme-cute", "CUTE PLAY"]
];

const winningPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// APPLY THEME
function applyTheme() {
    game.className = "game-container " + themes[themeIndex][0];
    themeName.textContent = themes[themeIndex][1];
    updateColors();
}

// UPDATE TURN & MESSAGE COLORS BASED ON CURRENT THEME
function updateColors() {
    if (gameOver) return;
    turnDisplay.style.color = currentPlayer === "X" ? "var(--x)" : "var(--o)";
    message.style.color = currentPlayer === "X" ? "var(--x)" : "var(--o)";
}

// CHANGE THEME
function changeTheme() {
    themeIndex = (themeIndex + 1) % themes.length;
    applyTheme();
}

// RENDER BOARD
function renderBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = board[index];
        cell.className = "cell";

        if (board[index] === "X") {
            cell.classList.add("x");
        }

        if (board[index] === "O") {
            cell.classList.add("o");
        }

        cell.disabled =
            gameOver ||
            board[index] !== "" ||
            (computerMode && currentPlayer === "O");
    });

    turnDisplay.textContent = currentPlayer;
    updateColors();
}

// CHECK WINNER
function checkWinner(testBoard = board) {
    for (let pattern of winningPatterns) {
        const [a, b, c] = pattern;

        if (
            testBoard[a] &&
            testBoard[a] === testBoard[b] &&
            testBoard[a] === testBoard[c]
        ) {
            return {
                player: testBoard[a],
                pattern: pattern
            };
        }
    }

    return null;
}

// PLAYER MOVE
function playerMove(index) {
    if (gameOver || board[index] !== "") return;
    if (computerMode && currentPlayer === "O") return;

    board[index] = currentPlayer;

    const result = checkWinner();

    if (result) {
        finishGame(result);
        return;
    }

    if (board.every(cell => cell !== "")) {
        finishGame(null);
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    renderBoard();

    if (computerMode && currentPlayer === "O") {
        message.textContent = "🤖 Computer is thinking...";
        setTimeout(computerMove, 500);
    } else {
        message.textContent = currentPlayer + "'s Turn";
    }
}

// COMPUTER MOVE
function computerMove() {
    if (gameOver || !computerMode || currentPlayer !== "O") {
        return;
    }

    const level = document.getElementById("level").value;
    let move;

    if (level === "easy") {
        move = randomMove();
    } else if (level === "medium") {
        move = findWinningMove("O");

        if (move === null) {
            move = findWinningMove("X");
        }

        if (move === null) {
            move = randomMove();
        }
    } else {
        move = bestMove();
    }

    if (move === null || move === undefined) {
        move = randomMove();
    }

    if (move === null) return;

    board[move] = "O";

    const result = checkWinner();

    if (result) {
        finishGame(result);
        return;
    }

    if (board.every(cell => cell !== "")) {
        finishGame(null);
        return;
    }

    currentPlayer = "X";

    renderBoard();

    message.textContent = "Your Turn! X";
}

// RANDOM MOVE
function randomMove() {
    const emptyCells = board
        .map((value, index) => (value === "" ? index : null))
        .filter(index => index !== null);

    if (emptyCells.length === 0) return null;

    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

// FIND WINNING OR BLOCKING MOVE
function findWinningMove(player) {
    for (let i = 0; i < 9; i++) {
        if (board[i] !== "") continue;

        const testBoard = [...board];
        testBoard[i] = player;

        if (checkWinner(testBoard)) {
            return i;
        }
    }

    return null;
}

// HARD AI
function bestMove() {
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < 9; i++) {
        if (board[i] !== "") continue;

        board[i] = "O";
        let score = minimax(board, 0, false);
        board[i] = "";

        if (score > bestScore) {
            bestScore = score;
            move = i;
        }
    }

    return move;
}

// MINIMAX AI
function minimax(testBoard, depth, isMaximizing) {
    const result = checkWinner(testBoard);

    if (result) {
        return result.player === "O" ? 10 - depth : depth - 10;
    }

    if (testBoard.every(cell => cell !== "")) {
        return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {
            if (testBoard[i] !== "") continue;

            testBoard[i] = "O";
            let score = minimax(testBoard, depth + 1, false);
            testBoard[i] = "";

            bestScore = Math.max(bestScore, score);
        }

        return bestScore;
    } else {
        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {
            if (testBoard[i] !== "") continue;

            testBoard[i] = "X";
            let score = minimax(testBoard, depth + 1, true);
            testBoard[i] = "";

            bestScore = Math.min(score, bestScore);
        }

        return bestScore;
    }
}

// PERFECT CENTER WINNING LINE
function showWinningLine(pattern) {
    const startCell = cells[pattern[0]];
    const endCell = cells[pattern[2]];

    const boardRect = boardEl.getBoundingClientRect();
    const startRect = startCell.getBoundingClientRect();
    const endRect = endCell.getBoundingClientRect();

    // Calculate exact center of first and last winning cell relative to board
    const x1 = startRect.left - boardRect.left - boardEl.clientLeft + startRect.width / 2;
    const y1 = startRect.top - boardRect.top - boardEl.clientTop + startRect.height / 2;
    const x2 = endRect.left - boardRect.left - boardEl.clientLeft + endRect.width / 2;
    const y2 = endRect.top - boardRect.top - boardEl.clientTop + endRect.height / 2;

    const length = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

    winnerLine.style.left = `${x1}px`;
    winnerLine.style.top = `${y1 - 3.5}px`;
    winnerLine.style.transform = `rotate(${angle}deg)`;
    winnerLine.style.width = `${length}px`;

    requestAnimationFrame(() => {
        winnerLine.classList.add("show");
    });
}

function hideWinningLine() {
    winnerLine.classList.remove("show");
    winnerLine.style.width = "0px";
    lastWinPattern = null;
}

// Keep line centered on window resize
window.addEventListener("resize", () => {
    if (lastWinPattern) {
        showWinningLine(lastWinPattern);
    }
});

// FINISH GAME
function finishGame(result) {
    gameOver = true;

    if (result) {
        const winner = result.player;
        lastWinPattern = result.pattern;

        if (winner === "X") {
            scoreX++;
            message.style.color = "var(--x)";
        } else {
            scoreO++;
            message.style.color = "var(--o)";
        }

        scoreXDisplay.textContent = scoreX;
        scoreODisplay.textContent = scoreO;

        message.textContent =
            winner === "X"
                ? "🎉 X WINS!"
                : computerMode
                    ? "🤖 COMPUTER WINS!"
                    : "🎉 O WINS!";

        // Render board first
        renderBoard();

        // Add winning glow to winning cells
        result.pattern.forEach(index => {
            cells[index].classList.add("winner");
        });

        // Draw straight line directly across centers of winning cells
        showWinningLine(result.pattern);
    } else {
        message.textContent = "🤝 IT'S A DRAW!";
        message.style.color = "var(--line)";
        renderBoard();
    }

    turnDisplay.textContent = "END";
    turnDisplay.style.color = "var(--line)";
    roundDisplay.textContent = "Round " + round + " Complete";

    // Automatic next round after 3 seconds
    clearTimeout(nextRoundTimer);
    nextRoundTimer = setTimeout(() => {
        startNewRound(true);
    }, 3000);
}

// NEW ROUND
function startNewRound(rotateTheme = true) {
    clearTimeout(nextRoundTimer);

    board = Array(9).fill("");
    currentPlayer = "X";
    gameOver = false;
    round++;

    // Remove old winning line
    hideWinningLine();

    // Rotate theme
    if (rotateTheme) {
        themeIndex = (themeIndex + 1) % themes.length;
        applyTheme();
    }

    roundDisplay.textContent = "Round " + round;
    message.textContent = "X's Turn";

    renderBoard();
}

// TWO PLAYER MODE
document.getElementById("twoPlayer").addEventListener("click", function () {
    computerMode = false;

    this.classList.add("active");
    document.getElementById("computer").classList.remove("active");

    document.getElementById("playerX").textContent = "PLAYER X";
    document.getElementById("playerO").textContent = "PLAYER O";
    document.getElementById("subtitle").textContent = "Two players · Take turns";

    startNewRound(false);
});

// COMPUTER MODE
document.getElementById("computer").addEventListener("click", function () {
    computerMode = true;

    this.classList.add("active");
    document.getElementById("twoPlayer").classList.remove("active");

    document.getElementById("playerX").textContent = "YOU (X)";
    document.getElementById("playerO").textContent = "AI (O)";
    document.getElementById("subtitle").textContent = "You are X · Computer is O";

    startNewRound(false);
});

// CELL CLICK
cells.forEach((cell, index) => {
    cell.addEventListener("click", () => {
        playerMove(index);
    });
});

// NEW GAME BUTTON
document.getElementById("newGame").addEventListener("click", () => {
    startNewRound(true);
});

// RESET SCORE BUTTON
document.getElementById("resetScore").addEventListener("click", () => {
    scoreX = 0;
    scoreO = 0;

    scoreXDisplay.textContent = "0";
    scoreODisplay.textContent = "0";

    round = 0;

    startNewRound(true);
});

// CHANGE THEME BUTTON
document.getElementById("changeTheme").addEventListener("click", () => {
    themeIndex = (themeIndex + 1) % themes.length;
    applyTheme();
    message.textContent = "🎨 Theme: " + themes[themeIndex][1];
});

// INITIAL SETUP
applyTheme();
renderBoard();
