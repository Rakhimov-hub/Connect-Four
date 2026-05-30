// Connect 4 Heuristic & Minimax Analysis Engine for AI Coaching

const ROWS = 6;
const COLS = 7;

// Check if a window of 4 cells has matching pieces
function evaluateWindow(window, player) {
  const opponent = player === 'red' ? 'yellow' : 'red';
  let playerScore = 0;
  let opponentScore = 0;
  let emptyScore = 0;

  window.forEach(cell => {
    if (cell === player) playerScore++;
    else if (cell === opponent) opponentScore++;
    else emptyScore++;
  });

  if (playerScore === 4) return 1000;
  if (playerScore === 3 && emptyScore === 1) return 15;
  if (playerScore === 2 && emptyScore === 2) return 4;

  if (opponentScore === 3 && emptyScore === 1) return -80; // Opponent has 3 in a row
  if (opponentScore === 4) return -900;

  return 0;
}

// Evaluate entire board positional score for a player
export function scoreBoard(board, player) {
  let score = 0;

  // Center column preference
  const centerCol = Math.floor(COLS / 2);
  let centerCount = 0;
  for (let r = 0; r < ROWS; r++) {
    if (board[r][centerCol] === player) centerCount++;
  }
  score += centerCount * 4;

  // Horizontal evaluation
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS - 3; c++) {
      const window = [board[r][c], board[r][c+1], board[r][c+2], board[r][c+3]];
      score += evaluateWindow(window, player);
    }
  }

  // Vertical evaluation
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS - 3; r++) {
      const window = [board[r][c], board[r+1][c], board[r+2][c], board[r+3][c]];
      score += evaluateWindow(window, player);
    }
  }

  // Diagonal (positive slope)
  for (let r = 0; r < ROWS - 3; r++) {
    for (let c = 0; c < COLS - 3; c++) {
      const window = [board[r][c], board[r+1][c+1], board[r+2][c+2], board[r+3][c+3]];
      score += evaluateWindow(window, player);
    }
  }

  // Diagonal (negative slope)
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c < COLS - 3; c++) {
      const window = [board[r][c], board[r-1][c+1], board[r-2][c+2], board[r-3][c+3]];
      score += evaluateWindow(window, player);
    }
  }

  return score;
}

// Checks if player can win in next move
export function checkImmediateWin(board, player) {
  for (let c = 0; c < COLS; c++) {
    const r = getLowestEmptyRow(board, c);
    if (r !== -1) {
      const tempBoard = copyBoard(board);
      tempBoard[r][c] = player;
      if (checkWin(tempBoard, r, c)) {
        return c;
      }
    }
  }
  return -1;
}

function getLowestEmptyRow(board, col) {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (!board[r][col]) return r;
  }
  return -1;
}

function copyBoard(board) {
  return board.map(row => [...row]);
}

// Check for winning lines passing through a cell
export function checkWin(board, r, c) {
  const val = board[r][c];
  if (!val) return null;
  const p = val.split('-')[0]; // Нормализуем ('red-shield' -> 'red')

  // Directions: [dr, dc]
  const dirs = [
    [0, 1],   // horizontal
    [1, 0],   // vertical
    [1, 1],   // diagonal down-right
    [1, -1]   // diagonal down-left
  ];

  for (const [dr, dc] of dirs) {
    let count = 1;
    const cells = [[r, c]];

    // Check forward
    let nr = r + dr;
    let nc = c + dc;
    while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] && board[nr][nc].split('-')[0] === p) {
      count++;
      cells.push([nr, nc]);
      nr += dr;
      nc += dc;
    }

    // Check backward
    nr = r - dr;
    nc = c - dc;
    while (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] && board[nr][nc].split('-')[0] === p) {
      count++;
      cells.push([nr, nc]);
      nr -= dr;
      nc -= dc;
    }

    if (count >= 4) {
      return { winner: p, cells };
    }
  }
  return null;
}

// Analyze entire match history
export function analyzeMatch(history, isPowerupMode = false) {
  const analysis = [];
  let tempBoard = Array(6).fill(null).map(() => Array(7).fill(null));

  history.forEach((move, index) => {
    const { player, col, powerUp } = move;
    const opponent = player === 'red' ? 'yellow' : 'red';
    
    // 1. Check if there was an opponent winning threat before this move
    const opponentWinCol = checkImmediateWin(tempBoard, opponent);
    const playerWinCol = checkImmediateWin(tempBoard, player);

    // 2. Evaluate all options for the current player at this board state
    const options = [];
    for (let c = 0; c < COLS; c++) {
      const r = getLowestEmptyRow(tempBoard, c);
      if (r !== -1) {
        const boardAfterMove = copyBoard(tempBoard);
        
        // Emulate powerup bomb if applied
        if (isPowerupMode && powerUp === 'bomb') {
          // Explode
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
                boardAfterMove[nr][nc] = null;
              }
            }
          }
        } else {
          boardAfterMove[r][c] = player;
        }

        const score = scoreBoard(boardAfterMove, player) - scoreBoard(boardAfterMove, opponent);
        options.push({ col: c, score });
      }
    }

    // Sort options to find best column
    options.sort((a, b) => b.score - a.score);
    const bestOption = options[0];
    const actualScore = options.find(o => o.col === col)?.score || 0;

    let classification = 'good'; // 'best', 'forced', 'blunder', 'mistake', 'good', 'fork'
    let comment = '';

    // 3. Determine classification & comments (in Russian)
    if (playerWinCol !== -1 && col === playerWinCol) {
      classification = 'best';
      comment = 'Отличный завершающий ход! Ты заметил победную линию и завершил игру в свою пользу.';
    } else if (opponentWinCol !== -1) {
      // Opponent had a win threat
      if (col === opponentWinCol) {
        classification = 'forced';
        comment = `Вынужденный оборонительный ход. Соперник угрожал победой в колонке ${opponentWinCol + 1}, но ты вовремя заблокировал угрозу.`;
      } else {
        classification = 'blunder';
        comment = `Зевок! Ты пропустил прямую победную угрозу соперника в колонке ${opponentWinCol + 1}. Соперник может выиграть в один ход.`;
      }
    } else if (bestOption && col === bestOption.col) {
      classification = 'best';
      comment = `Лучший ход! Колонка ${col + 1} дает тебе максимальное стратегическое преимущество и контроль над полем.`;
    } else if (bestOption && (bestOption.score - actualScore > 80)) {
      classification = 'blunder';
      comment = `Серьезная ошибка. Ход в колонку ${col + 1} сильно ухудшает твою позицию. Гораздо лучше было сыграть в колонку ${bestOption.col + 1}.`;
    } else if (bestOption && (bestOption.score - actualScore > 25)) {
      classification = 'mistake';
      comment = `Неточный ход. У тебя был более сильный вариант в колонке ${bestOption.col + 1}, дающий лучший контроль центра.`;
    } else {
      // Standard good move
      comment = `Хороший, надежный ход в колонку ${col + 1}. Ты продолжаешь выстраивать стратегическую позицию.`;
    }

    // Detect if this created double threat (fork)
    if (classification === 'good' || classification === 'best') {
      const testBoard = copyBoard(tempBoard);
      const rowPlayed = getLowestEmptyRow(testBoard, col);
      if (rowPlayed !== -1) {
        testBoard[rowPlayed][col] = player;
        // Count winning spots now
        let winspots = 0;
        for (let c = 0; c < COLS; c++) {
          const r = getLowestEmptyRow(testBoard, c);
          if (r !== -1) {
            const nextBoard = copyBoard(testBoard);
            nextBoard[r][c] = player;
            if (checkWin(nextBoard, r, c)) winspots++;
          }
        }
        if (winspots >= 2) {
          classification = 'fork';
          comment = `Победная вилка! Этим ходом ты создал сразу несколько (${winspots}) победных угроз. Заблокировать обе соперник не сможет.`;
        }
      }
    }

    // Apply the actual move to tempBoard for next iteration
    const row = getLowestEmptyRow(tempBoard, col);
    if (row !== -1) {
      if (isPowerupMode && powerUp === 'bomb') {
        // Bomb explosion
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
              if (tempBoard[nr][nc] && tempBoard[nr][nc].startsWith('shield')) {
                // Shield survives, but loses shield wrapper if hit (or just stays)
                continue; 
              }
              tempBoard[nr][nc] = null;
            }
          }
        }
      } else {
        // Powerups might add shield/extra
        let tokenVal = player;
        if (isPowerupMode && powerUp === 'shield') {
          tokenVal = `${player}-shield`;
        }
        tempBoard[row][col] = tokenVal;
      }
    }

    analysis.push({
      moveIndex: index,
      player,
      col,
      row,
      powerUp,
      classification,
      comment,
      scoreBeforeMove: scoreBoard(tempBoard, 'red') - scoreBoard(tempBoard, 'yellow')
    });
  });

  return analysis;
}
