import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json()); // Enable JSON body parsing

// MySQL Database Config
const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306,
};

const DB_NAME = process.env.DB_NAME || 'connect4_db';

let db = null;
const fallbackUsers = {}; // Memory fallback if MySQL is offline

async function initDatabase() {
  try {
    // 1. Connect to MySQL server to check/create the DB
    const tempConn = await mysql.createConnection(dbConfig);
    await tempConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    await tempConn.end();

    // 2. Connect to the actual database pool
    db = mysql.createPool({
      ...dbConfig,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // 3. Create users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        city VARCHAR(50) NOT NULL,
        mmr INT DEFAULT 1000,
        coins INT DEFAULT 200,
        skin VARCHAR(50) DEFAULT 'classic',
        unlockedSkins TEXT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=MyISAM
    `);
    console.log('MySQL Database and tables initialized successfully in XAMPP');
  } catch (err) {
    console.warn('\x1b[33m%s\x1b[0m', '⚠️ WARNING: Could not connect to XAMPP MySQL database.');
    console.warn('\x1b[33m%s\x1b[0m', 'Please ensure MySQL is started in XAMPP Control Panel.');
    console.warn('\x1b[33m%s\x1b[0m', 'Backend will use a temporary local in-memory fallback for registration.');
    db = null;
  }
}

initDatabase();

// --- REST API for Registration and Login ---

// Register User Endpoint
app.post('/api/register', async (req, res) => {
  const { username, password, city } = req.body;

  if (!username || !password || !city) {
    return res.status(400).send({ success: false, message: 'Все поля обязательны к заполнению' });
  }

  const defaultProfile = {
    name: username,
    skin: 'classic',
    city: city,
    coins: 200,
    mmr: 1000,
    unlockedSkins: ['classic']
  };

  if (db) {
    try {
      // Check if username exists
      const [rows] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
      if (rows.length > 0) {
        return res.status(400).send({ success: false, message: 'Имя пользователя уже занято' });
      }

      // Insert new user
      await db.query(
        'INSERT INTO users (username, password, city, unlockedSkins) VALUES (?, ?, ?, ?)',
        [username, password, city, JSON.stringify(['classic'])]
      );

      return res.send({ success: true, user: defaultProfile });
    } catch (e) {
      console.error(e);
      return res.status(500).send({ success: false, message: 'Ошибка базы данных' });
    }
  } else {
    // Fallback to memory
    if (fallbackUsers[username.toLowerCase()]) {
      return res.status(400).send({ success: false, message: 'Имя пользователя уже занято (В памяти)' });
    }

    fallbackUsers[username.toLowerCase()] = {
      password,
      profile: defaultProfile
    };

    return res.send({ success: true, user: defaultProfile, note: 'Сохранено во временной памяти (БД XAMPP выключена)' });
  }
});

// Login User Endpoint
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send({ success: false, message: 'Введите имя пользователя и пароль' });
  }

  if (db) {
    try {
      const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
      if (rows.length === 0) {
        return res.status(400).send({ success: false, message: 'Пользователь не найден' });
      }

      const userRow = rows[0];
      if (userRow.password !== password) {
        return res.status(400).send({ success: false, message: 'Неверный пароль' });
      }

      let unlockedSkins = ['classic'];
      try {
        if (userRow.unlockedSkins) {
          unlockedSkins = JSON.parse(userRow.unlockedSkins);
        }
      } catch (err) {
        console.error(err);
      }

      const profile = {
        name: userRow.username,
        skin: userRow.skin,
        city: userRow.city,
        coins: userRow.coins,
        mmr: userRow.mmr,
        unlockedSkins
      };

      return res.send({ success: true, user: profile });
    } catch (e) {
      console.error(e);
      return res.status(500).send({ success: false, message: 'Ошибка базы данных' });
    }
  } else {
    // Fallback memory
    const user = fallbackUsers[username.toLowerCase()];
    if (!user) {
      return res.status(400).send({ success: false, message: 'Пользователь не найден в памяти' });
    }

    if (user.password !== password) {
      return res.status(400).send({ success: false, message: 'Неверный пароль' });
    }

    return res.send({ success: true, user: user.profile });
  }
});

// Sync Profile Endpoint
app.post('/api/save-profile', async (req, res) => {
  const { username, coins, mmr, skin, unlockedSkins } = req.body;

  if (!username) {
    return res.status(400).send({ success: false, message: 'Missing username' });
  }

  if (db) {
    try {
      await db.query(
        'UPDATE users SET coins = ?, mmr = ?, skin = ?, unlockedSkins = ? WHERE username = ?',
        [coins, mmr, skin, JSON.stringify(unlockedSkins), username]
      );
      return res.send({ success: true });
    } catch (e) {
      console.error(e);
      return res.status(500).send({ success: false, message: 'DB Save Error' });
    }
  } else {
    // Fallback save
    const user = fallbackUsers[username.toLowerCase()];
    if (user) {
      user.profile = {
        ...user.profile,
        coins,
        mmr,
        skin,
        unlockedSkins
      };
      return res.send({ success: true, note: 'Saved in memory' });
    }
    return res.status(400).send({ success: false, message: 'User not found in memory' });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.send({ 
    status: 'ok', 
    databaseConnected: db !== null, 
    activeRooms: Object.keys(rooms).length 
  });
});

const server = createServer(app);
const wss = new WebSocketServer({ server });

const rooms = {};

// Helper to generate room codes
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

wss.on('connection', (ws) => {
  let currentRoomId = null;
  let playerSymbol = null; // 'red' or 'yellow'

  console.log('New client connected');

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      const { type, roomId, payload } = data;

      switch (type) {
        case 'CREATE_ROOM': {
          const newRoomId = generateRoomCode();
          rooms[newRoomId] = {
            id: newRoomId,
            players: [{ ws, name: payload.name || 'Anonymous', skin: payload.skin || 'classic', city: payload.city || 'Almaty' }],
            status: 'waiting',
            board: Array(6).fill(null).map(() => Array(7).fill(null)),
            currentPlayer: 'red',
            settings: payload.settings || { mode: 'standard', timer: 20 },
            moves: []
          };

          currentRoomId = newRoomId;
          playerSymbol = 'red';

          ws.send(JSON.stringify({
            type: 'ROOM_CREATED',
            roomId: newRoomId,
            payload: {
              symbol: 'red',
              settings: rooms[newRoomId].settings
            }
          }));
          console.log(`Room created: ${newRoomId}`);
          break;
        }

        case 'JOIN_ROOM': {
          const roomToJoin = rooms[roomId];
          if (!roomToJoin) {
            ws.send(JSON.stringify({ type: 'ERROR', payload: { message: 'Room not found' } }));
            return;
          }
          if (roomToJoin.players.length >= 2) {
            ws.send(JSON.stringify({ type: 'ERROR', payload: { message: 'Room is full' } }));
            return;
          }

          roomToJoin.players.push({
            ws,
            name: payload.name || 'Anonymous',
            skin: payload.skin || 'classic',
            city: payload.city || 'Almaty'
          });
          roomToJoin.status = 'playing';
          currentRoomId = roomId;
          playerSymbol = 'yellow';

          // Tell the joining player they are yellow
          ws.send(JSON.stringify({
            type: 'ROOM_JOINED',
            roomId,
            payload: {
              symbol: 'yellow',
              settings: roomToJoin.settings,
              opponentName: roomToJoin.players[0].name,
              opponentSkin: roomToJoin.players[0].skin,
              opponentCity: roomToJoin.players[0].city
            }
          }));

          // Notify the creator that the opponent has joined
          roomToJoin.players[0].ws.send(JSON.stringify({
            type: 'OPPONENT_JOINED',
            payload: {
              opponentName: payload.name || 'Anonymous',
              opponentSkin: payload.skin || 'classic',
              opponentCity: payload.city || 'Almaty'
            }
          }));

          console.log(`Player joined room: ${roomId}`);
          break;
        }

        case 'MAKE_MOVE': {
          const room = rooms[currentRoomId];
          if (!room) return;

          // Record the move and broadcast
          room.moves.push(payload);
          room.currentPlayer = room.currentPlayer === 'red' ? 'yellow' : 'red';

          // Relay the move to the other player
          room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(JSON.stringify({
                type: 'MOVE_MADE',
                payload
              }));
            }
          });
          break;
        }

        case 'TIME_UP': {
          const room = rooms[currentRoomId];
          if (!room) return;

          // Broadcast timeout
          room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(JSON.stringify({
                type: 'OPPONENT_TIME_UP'
              }));
            }
          });
          break;
        }

        case 'REQUEST_REMATCH': {
          const room = rooms[currentRoomId];
          if (!room) return;

          room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(JSON.stringify({
                type: 'REMATCH_REQUESTED'
              }));
            }
          });
          break;
        }

        case 'ACCEPT_REMATCH': {
          const room = rooms[currentRoomId];
          if (!room) return;

          room.board = Array(6).fill(null).map(() => Array(7).fill(null));
          room.currentPlayer = 'red';
          room.moves = [];

          room.players.forEach((player) => {
            if (player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(JSON.stringify({
                type: 'REMATCH_STARTED'
              }));
            }
          });
          break;
        }

        case 'CHAT_MESSAGE': {
          const room = rooms[currentRoomId];
          if (!room) return;

          room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(JSON.stringify({
                type: 'CHAT_RECEIVED',
                payload: {
                  sender: playerSymbol,
                  text: payload.text
                }
              }));
            }
          });
          break;
        }
      }
    } catch (e) {
      console.error('Error handling websocket message: ', e);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected');
    if (currentRoomId && rooms[currentRoomId]) {
      const room = rooms[currentRoomId];
      // Remove player
      room.players = room.players.filter((p) => p.ws !== ws);

      if (room.players.length === 0) {
        delete rooms[currentRoomId];
        console.log(`Room ${currentRoomId} deleted (empty)`);
      } else {
        // Notify the remaining player
        room.players.forEach((p) => {
          if (p.ws.readyState === WebSocket.OPEN) {
            p.ws.send(JSON.stringify({
              type: 'OPPONENT_DISCONNECTED'
            }));
          }
        });
        room.status = 'abandoned';
      }
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
