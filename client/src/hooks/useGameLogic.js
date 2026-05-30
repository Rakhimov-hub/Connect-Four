import { useState, useEffect, useRef, useCallback } from 'react';
import { checkWin, checkImmediateWin, scoreBoard } from '../utils/coachEngine';
import { audio } from '../utils/audio';

const ROWS = 6;
const COLS = 7;

export function useGameLogic() {
  // Game Setup & Navigation
  const [gameMode, setGameMode] = useState('menu'); // 'menu', 'playing', 'ended', 'coaching'
  const [opponentType, setOpponentType] = useState('ai'); // 'ai', 'local', 'online'
  const [aiDifficulty, setAiDifficulty] = useState('medium'); // 'easy', 'medium', 'hard'
  const [usePowerups, setUsePowerups] = useState(false);
  const [blitzTimerVal, setBlitzTimerVal] = useState(20); // 10, 20, 30, 0 (no timer)

  // Game Board & Play States
  const [board, setBoard] = useState(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
  const [currentPlayer, setCurrentPlayer] = useState('red'); // 'red' or 'yellow'
  const [mySymbol, setMySymbol] = useState('red'); // For online multiplayer
  const [winner, setWinner] = useState(null); // null, 'red', 'yellow', 'draw'
  const [winningCells, setWinningCells] = useState([]); // Array of [r, c]
  const [history, setHistory] = useState([]); // Array of { player, col, row, powerUp }

  // Powerups Inventory: { bomb, shield, extra }
  const [powerupsInventory, setPowerupsInventory] = useState({
    red: { bomb: 1, shield: 1, extra: 1 },
    yellow: { bomb: 1, shield: 1, extra: 1 }
  });
  const [activePowerup, setActivePowerup] = useState(null); // null, 'bomb', 'shield', 'extra'

  // Blitz Timer
  const [timeLeft, setTimeLeft] = useState(blitzTimerVal);
  const timerRef = useRef(null);

  // Online Multiplayer Websocket States
  const [roomId, setRoomId] = useState('');
  const [onlineStatus, setOnlineStatus] = useState('disconnected'); // 'disconnected', 'connecting', 'waiting', 'playing', 'abandoned'
  const [opponentInfo, setOpponentInfo] = useState({ name: 'Соперник', skin: 'classic', city: 'Алматы' });
  const [chatMessages, setChatMessages] = useState([]);
  const socketRef = useRef(null);

  // Local Player Profile
  const [playerProfile, setPlayerProfile] = useState({
    name: 'Игрок',
    skin: 'classic',
    city: 'Алматы',
    coins: 200,
    mmr: 1000,
    unlockedSkins: ['classic']
  });

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Load profile from localstorage safely merging defaults
  useEffect(() => {
    const saved = localStorage.getItem('c4_blitz_profile');
    const wasLoggedIn = localStorage.getItem('c4_is_logged_in') === 'true';
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setPlayerProfile(prev => ({
            ...prev,
            ...parsed,
            unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : prev.unlockedSkins
          }));
          if (wasLoggedIn) {
            setIsLoggedIn(true);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleLoginSuccess = (profileData) => {
    setPlayerProfile(profileData);
    setIsLoggedIn(true);
    localStorage.setItem('c4_is_logged_in', 'true');
    localStorage.setItem('c4_blitz_profile', JSON.stringify(profileData));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('c4_is_logged_in');
    setPlayerProfile({
      name: 'Игрок',
      skin: 'classic',
      city: 'Алматы',
      coins: 200,
      mmr: 1000,
      unlockedSkins: ['classic']
    });
  };

  const saveProfile = async (newProfile) => {
    setPlayerProfile(newProfile);
    localStorage.setItem('c4_blitz_profile', JSON.stringify(newProfile));

    // Sync with XAMPP MySQL database if logged in
    if (isLoggedIn && newProfile?.name) {
      try {
        const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';
        await fetch(`${apiBase}/api/save-profile`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: newProfile.name,
            coins: newProfile.coins,
            mmr: newProfile.mmr,
            skin: newProfile.skin,
            unlockedSkins: newProfile.unlockedSkins
          })
        });
      } catch (e) {
        console.error('Failed to sync profile with database:', e);
      }
    }
  };

  // Sound effects
  const playSound = (type) => {
    if (type === 'drop') audio.playDrop();
    else if (type === 'win') audio.playWin();
    else if (type === 'tick') audio.playTick();
    else if (type === 'powerup') audio.playPowerup();
    else if (type === 'error') audio.playError();
    else if (type === 'click') audio.playClick();
  };

  // Helper to find lowest empty row in a column
  const getLowestEmptyRow = (currentBoard, col) => {
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!currentBoard[r][col]) return r;
    }
    return -1;
  };

  // Check for Draw
  const isBoardFull = (currentBoard) => {
    return currentBoard[0].every(cell => cell !== null);
  };

  // Reset Game State
  const resetGame = useCallback((keepSettings = true) => {
    setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
    setCurrentPlayer('red');
    setWinner(null);
    setWinningCells([]);
    setHistory([]);
    setPowerupsInventory({
      red: { bomb: 1, shield: 1, extra: 1 },
      yellow: { bomb: 1, shield: 1, extra: 1 }
    });
    setActivePowerup(null);
    setTimeLeft(blitzTimerVal);
    if (!keepSettings) {
      setGameMode('menu');
      setRoomId('');
      setOnlineStatus('disconnected');
      if (socketRef.current) {
        socketRef.current.close();
      }
    }
  }, [blitzTimerVal]);

  // Handle Blitz timer tick
  useEffect(() => {
    if (gameMode !== 'playing' || blitzTimerVal === 0) return;
    if (opponentType === 'online' && onlineStatus !== 'playing') return;

    // Tick sound if running out of time
    if (timeLeft <= 5 && timeLeft > 0) {
      playSound('tick');
    }

    if (timeLeft === 0) {
      // Time ran out!
      if (opponentType === 'online') {
        if (currentPlayer === mySymbol) {
          socketRef.current.send(JSON.stringify({
            type: 'TIME_UP',
            roomId
          }));
          // Skip turn
          setCurrentPlayer(currentPlayer === 'red' ? 'yellow' : 'red');
          setTimeLeft(blitzTimerVal);
        }
      } else {
        // Local or AI turn skip
        playSound('error');
        setCurrentPlayer(currentPlayer === 'red' ? 'yellow' : 'red');
        setTimeLeft(blitzTimerVal);
      }
      return;
    }

    timerRef.current = setTimeout(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timerRef.current);
  }, [timeLeft, currentPlayer, gameMode, blitzTimerVal, opponentType, onlineStatus, mySymbol, roomId]);

  // Restart timer on turn change
  useEffect(() => {
    if (gameMode === 'playing') {
      setTimeLeft(blitzTimerVal);
    }
  }, [currentPlayer, gameMode, blitzTimerVal]);

  // Connect to Online Websocket Server
  const connectOnline = (action, code = '') => {
    setOnlineStatus('connecting');
    setOpponentType('online');
    
    // Connect to WebSocket server running on local port 3001
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001';
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      if (action === 'create') {
        socket.send(JSON.stringify({
          type: 'CREATE_ROOM',
          payload: {
            name: playerProfile.name,
            skin: playerProfile.skin,
            city: playerProfile.city,
            settings: { mode: usePowerups ? 'tactics' : 'standard', timer: blitzTimerVal }
          }
        }));
      } else if (action === 'join') {
        socket.send(JSON.stringify({
          type: 'JOIN_ROOM',
          roomId: code.toUpperCase(),
          payload: {
            name: playerProfile.name,
            skin: playerProfile.skin,
            city: playerProfile.city
          }
        }));
      }
    };

    socket.onclose = () => {
      setOnlineStatus('disconnected');
    };
  };

  // Keep WebSocket message handler updated with the latest React state (no stale closures)
  useEffect(() => {
    if (!socketRef.current) return;

    socketRef.current.onmessage = (event) => {
      const message = JSON.parse(event.data);
      const { type, roomId: serverRoomId, payload } = message;

      switch (type) {
        case 'ROOM_CREATED':
          setRoomId(serverRoomId);
          setMySymbol('red');
          setOnlineStatus('waiting');
          break;

        case 'ROOM_JOINED':
          setRoomId(serverRoomId);
          setMySymbol('yellow');
          setOnlineStatus('playing');
          setGameMode('playing');
          setOpponentInfo({
            name: payload.opponentName,
            skin: payload.opponentSkin,
            city: payload.opponentCity
          });
          resetGame();
          break;

        case 'OPPONENT_JOINED':
          setOnlineStatus('playing');
          setGameMode('playing');
          setOpponentInfo({
            name: payload.opponentName,
            skin: payload.opponentSkin,
            city: payload.opponentCity
          });
          resetGame();
          break;

        case 'MOVE_MADE': {
          const { col, powerUp } = payload;
          applyPiece(col, powerUp, true);
          break;
        }

        case 'OPPONENT_TIME_UP': {
          playSound('error');
          setCurrentPlayer(currentPlayer === 'red' ? 'yellow' : 'red');
          setTimeLeft(blitzTimerVal);
          break;
        }

        case 'CHAT_RECEIVED': {
          setChatMessages(prev => [...prev, { sender: payload.sender, text: payload.text }]);
          break;
        }

        case 'OPPONENT_DISCONNECTED':
          setOnlineStatus('abandoned');
          setWinner(mySymbol);
          playSound('win');
          // Earn points for winner
          saveProfile({
            ...playerProfile,
            coins: playerProfile.coins + 50,
            mmr: playerProfile.mmr + 20
          });
          break;

        case 'REMATCH_REQUESTED':
          // Opponent wants rematch
          if (window.confirm('Соперник предлагает сыграть еще раз! Начать заново?')) {
            acceptRematch();
          }
          break;

        case 'REMATCH_STARTED':
          resetGame();
          setGameMode('playing');
          break;

        case 'ERROR':
          alert(payload.message);
          setOnlineStatus('disconnected');
          setOpponentType('ai');
          setGameMode('menu');
          break;
      }
    };
  });

  const sendChatMessage = (text) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({
        type: 'CHAT_MESSAGE',
        payload: { text }
      }));
      setChatMessages(prev => [...prev, { sender: mySymbol, text }]);
    }
  };

  // AI Minimax Algorithm Solver
  const makeAiMove = useCallback(() => {
    if (gameMode !== 'playing' || winner) return;

    // Pick column based on difficulty
    let chosenCol = -1;

    // Immediate win checking (AI or Opponent blocking)
    const aiWinCol = checkImmediateWin(board, 'yellow');
    const playerWinCol = checkImmediateWin(board, 'red');

    if (aiDifficulty === 'easy') {
      // Random moves 70% of time
      if (Math.random() < 0.7) {
        const valids = [];
        for (let c = 0; c < COLS; c++) {
          if (getLowestEmptyRow(board, c) !== -1) valids.push(c);
        }
        chosenCol = valids[Math.floor(Math.random() * valids.length)];
      } else {
        chosenCol = playerWinCol !== -1 ? playerWinCol : (aiWinCol !== -1 ? aiWinCol : 3);
      }
    } else if (aiDifficulty === 'medium') {
      // Direct Block or Win Heuristics
      if (aiWinCol !== -1) {
        chosenCol = aiWinCol;
      } else if (playerWinCol !== -1) {
        chosenCol = playerWinCol;
      } else {
        // Score columns 1 step ahead
        let bestScore = -Infinity;
        const valids = [];
        for (let c = 0; c < COLS; c++) {
          const r = getLowestEmptyRow(board, c);
          if (r !== -1) {
            const nextB = board.map(row => [...row]);
            nextB[r][c] = 'yellow';
            const score = scoreBoard(nextB, 'yellow') - scoreBoard(nextB, 'red');
            if (score > bestScore) {
              bestScore = score;
              valids.length = 0; // Clear
              valids.push(c);
            } else if (score === bestScore) {
              valids.push(c);
            }
          }
        }
        chosenCol = valids[Math.floor(Math.random() * valids.length)];
      }
    } else {
      // Unbeatable Hard level: Minimax depth 4
      let bestScore = -Infinity;
      let bestCols = [];
      
      for (let c = 0; c < COLS; c++) {
        const r = getLowestEmptyRow(board, c);
        if (r !== -1) {
          const nextB = board.map(row => [...row]);
          nextB[r][c] = 'yellow';
          const score = minimax(nextB, 4, -Infinity, Infinity, false);
          if (score > bestScore) {
            bestScore = score;
            bestCols = [c];
          } else if (score === bestScore) {
            bestCols.push(c);
          }
        }
      }
      chosenCol = bestCols[Math.floor(Math.random() * bestCols.length)];
    }

    // Safety fallback
    if (chosenCol === -1 || getLowestEmptyRow(board, chosenCol) === -1) {
      const valids = [];
      for (let c = 0; c < COLS; c++) {
        if (getLowestEmptyRow(board, c) !== -1) valids.push(c);
      }
      chosenCol = valids[Math.floor(Math.random() * valids.length)];
    }

    // Trigger drop
    setTimeout(() => {
      // AI powerups simulation
      let aiPowerup = null;
      if (usePowerups && Math.random() < 0.25) {
        const inventory = powerupsInventory.yellow;
        const available = Object.keys(inventory).filter(k => inventory[k] > 0);
        if (available.length > 0) {
          aiPowerup = available[Math.floor(Math.random() * available.length)];
        }
      }
      applyPiece(chosenCol, aiPowerup, true);
    }, 600);
  }, [board, gameMode, winner, aiDifficulty, usePowerups, powerupsInventory]);

  // Minimax with Alpha-Beta
  function minimax(node, depth, alpha, beta, maximizingPlayer) {
    // Terminal check
    const valids = [];
    for (let c = 0; c < COLS; c++) {
      const r = getLowestEmptyRow(node, c);
      if (r !== -1) valids.push({ r, c });
    }

    // Check if game ended in this state
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (node[r][c]) {
          const win = checkWin(node, r, c);
          if (win) {
            return win.winner === 'yellow' ? 10000 + depth : -10000 - depth;
          }
        }
      }
    }

    if (depth === 0 || valids.length === 0) {
      return scoreBoard(node, 'yellow') - scoreBoard(node, 'red');
    }

    if (maximizingPlayer) {
      let maxEval = -Infinity;
      for (const cell of valids) {
        const nextB = node.map(row => [...row]);
        nextB[cell.r][cell.c] = 'yellow';
        const score = minimax(nextB, depth - 1, alpha, beta, false);
        maxEval = Math.max(maxEval, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Infinity;
      for (const cell of valids) {
        const nextB = node.map(row => [...row]);
        nextB[cell.r][cell.c] = 'red';
        const score = minimax(nextB, depth - 1, alpha, beta, true);
        minEval = Math.min(minEval, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  // Handle AI turn
  useEffect(() => {
    if (opponentType === 'ai' && currentPlayer === 'yellow' && gameMode === 'playing' && !winner) {
      makeAiMove();
    }
  }, [currentPlayer, opponentType, gameMode, winner, makeAiMove]);

  // Drop a piece into a column
  const applyPiece = (col, powerUp = null, fromOpponent = false) => {
    const row = getLowestEmptyRow(board, col);
    if (row === -1) {
      playSound('error');
      return false;
    }

    // Security check for online turns
    if (opponentType === 'online' && !fromOpponent && currentPlayer !== mySymbol) {
      return false;
    }

    playSound(powerUp ? 'powerup' : 'drop');

    const nextBoard = board.map(r => [...r]);
    const player = opponentType === 'online'
      ? (fromOpponent ? (mySymbol === 'red' ? 'yellow' : 'red') : mySymbol)
      : currentPlayer;

    // Power-up Action Execution
    if (powerUp === 'bomb') {
      // Destroy cells in a 3x3 radius
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = row + dr;
          const nc = col + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            const cellVal = nextBoard[nr][nc];
            // Shields protect tokens from explosion
            if (cellVal && cellVal.includes('shield')) {
              continue;
            }
            nextBoard[nr][nc] = null;
          }
        }
      }
    } else {
      let finalCellVal = player;
      if (powerUp === 'shield') {
        finalCellVal = `${player}-shield`;
      }
      nextBoard[row][col] = finalCellVal;
    }

    // Save history log (for AI Coach analysis)
    const newMove = { player, col, row, powerUp };
    const nextHistory = [...history, newMove];
    setHistory(nextHistory);

    // Apply inventory decrement
    if (powerUp) {
      setPowerupsInventory(prev => {
        const currentInv = prev[player];
        return {
          ...prev,
          [player]: {
            ...currentInv,
            [powerUp]: Math.max(0, currentInv[powerUp] - 1)
          }
        };
      });
    }

    setBoard(nextBoard);
    setActivePowerup(null);

    // Check for win conditions
    let winResult = null;
    if (powerUp !== 'bomb') {
      winResult = checkWin(nextBoard, row, col);
    } else {
      // Re-scan whole board for matches after explosion
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (nextBoard[r][c]) {
            const scan = checkWin(nextBoard, r, c);
            if (scan) {
              winResult = scan;
              break;
            }
          }
        }
        if (winResult) break;
      }
    }

    if (winResult) {
      setWinner(winResult.winner);
      setWinningCells(winResult.cells);
      setGameMode('ended');
      playSound('win');

      // Update statistics / currencies
      if (opponentType !== 'local') {
        const won = (opponentType === 'ai' && winResult.winner === 'red') || 
                    (opponentType === 'online' && winResult.winner === mySymbol);
        
        const coinEarned = won ? 100 : 20;
        const mmrChange = won ? 25 : -15;

        saveProfile({
          ...playerProfile,
          coins: playerProfile.coins + coinEarned,
          mmr: Math.max(100, playerProfile.mmr + mmrChange)
        });
      }
      return true;
    }

    if (isBoardFull(nextBoard)) {
      setWinner('draw');
      setGameMode('ended');
      return true;
    }

    // Handle Extra Turn Powerup:
    if (powerUp === 'extra') {
      // Active player drops again
      setTimeLeft(blitzTimerVal);
    } else {
      // Switch player
      setCurrentPlayer(player === 'red' ? 'yellow' : 'red');
    }

    // For online multiplayer: send move event to websocket
    if (opponentType === 'online' && !fromOpponent) {
      socketRef.current.send(JSON.stringify({
        type: 'MAKE_MOVE',
        roomId,
        payload: { col, powerUp }
      }));
    }

    return true;
  };

  // Send request for rematch in online multiplayer
  const requestRematch = () => {
    if (opponentType === 'online' && socketRef.current) {
      socketRef.current.send(JSON.stringify({
        type: 'REQUEST_REMATCH',
        roomId
      }));
    } else {
      resetGame();
      setGameMode('playing');
    }
  };

  const acceptRematch = () => {
    if (opponentType === 'online' && socketRef.current) {
      socketRef.current.send(JSON.stringify({
        type: 'ACCEPT_REMATCH',
        roomId
      }));
    }
  };

  return {
    gameMode,
    setGameMode,
    opponentType,
    setOpponentType,
    aiDifficulty,
    setAiDifficulty,
    usePowerups,
    setUsePowerups,
    blitzTimerVal,
    setBlitzTimerVal,
    
    board,
    currentPlayer,
    mySymbol,
    winner,
    winningCells,
    history,
    
    powerupsInventory,
    activePowerup,
    setActivePowerup,
    
    timeLeft,
    
    roomId,
    onlineStatus,
    opponentInfo,
    chatMessages,
    sendChatMessage,
    connectOnline,
    
    playerProfile,
    saveProfile,
    isLoggedIn,
    handleLoginSuccess,
    handleLogout,
    
    resetGame,
    applyPiece,
    requestRematch,
    acceptRematch,
    playSound
  };
}
