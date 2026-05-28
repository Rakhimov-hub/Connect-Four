"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const ws_1 = require("ws");
let GameGateway = class GameGateway {
    constructor() {
        this.rooms = {};
    }
    handleConnection(client) {
        console.log('New client connected to NestJS Gateway');
        client.on('message', (message) => {
            this.processRawMessage(client, message);
        });
    }
    handleDisconnect(client) {
        console.log('Client disconnected from NestJS Gateway');
        this.handleClientCleanup(client);
    }
    processRawMessage(client, message) {
        try {
            const data = JSON.parse(message);
            const { type, roomId, payload } = data;
            switch (type) {
                case 'CREATE_ROOM':
                    this.handleCreateRoom(client, payload);
                    break;
                case 'JOIN_ROOM':
                    this.handleJoinRoom(client, roomId, payload);
                    break;
                case 'MAKE_MOVE':
                    this.handleMakeMove(client, roomId, payload);
                    break;
                case 'TIME_UP':
                    this.handleTimeUp(client, roomId);
                    break;
                case 'REQUEST_REMATCH':
                    this.handleRequestRematch(client, roomId);
                    break;
                case 'ACCEPT_REMATCH':
                    this.handleAcceptRematch(client, roomId);
                    break;
                case 'CHAT_MESSAGE':
                    this.handleChatMessage(client, roomId, payload);
                    break;
            }
        }
        catch (e) {
            console.error('Error processing websocket message:', e);
        }
    }
    handleCreateRoom(ws, payload) {
        const newRoomId = this.generateRoomCode();
        this.rooms[newRoomId] = {
            id: newRoomId,
            players: [
                {
                    ws,
                    name: payload.name || 'Anonymous',
                    skin: payload.skin || 'classic',
                    city: payload.city || 'Almaty',
                    symbol: 'red',
                },
            ],
            status: 'waiting',
            board: Array(6).fill(null).map(() => Array(7).fill(null)),
            currentPlayer: 'red',
            settings: payload.settings || { mode: 'standard', timer: 20 },
            moves: [],
        };
        ws.send(JSON.stringify({
            type: 'ROOM_CREATED',
            roomId: newRoomId,
            payload: {
                symbol: 'red',
                settings: this.rooms[newRoomId].settings,
            },
        }));
        console.log(`Room created via NestJS: ${newRoomId}`);
    }
    handleJoinRoom(ws, roomId, payload) {
        const room = this.rooms[roomId];
        if (!room) {
            ws.send(JSON.stringify({ type: 'ERROR', payload: { message: 'Room not found' } }));
            return;
        }
        if (room.players.length >= 2) {
            ws.send(JSON.stringify({ type: 'ERROR', payload: { message: 'Room is full' } }));
            return;
        }
        room.players.push({
            ws,
            name: payload.name || 'Anonymous',
            skin: payload.skin || 'classic',
            city: payload.city || 'Almaty',
            symbol: 'yellow',
        });
        room.status = 'playing';
        ws.send(JSON.stringify({
            type: 'ROOM_JOINED',
            roomId,
            payload: {
                symbol: 'yellow',
                settings: room.settings,
                opponentName: room.players[0].name,
                opponentSkin: room.players[0].skin,
                opponentCity: room.players[0].city,
            },
        }));
        room.players[0].ws.send(JSON.stringify({
            type: 'OPPONENT_JOINED',
            payload: {
                opponentName: payload.name || 'Anonymous',
                opponentSkin: payload.skin || 'classic',
                opponentCity: payload.city || 'Almaty',
            },
        }));
        console.log(`Player joined room ${roomId} via NestJS`);
    }
    handleMakeMove(ws, roomId, payload) {
        const room = this.rooms[roomId];
        if (!room)
            return;
        room.moves.push(payload);
        room.currentPlayer = room.currentPlayer === 'red' ? 'yellow' : 'red';
        room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === ws_1.WebSocket.OPEN) {
                player.ws.send(JSON.stringify({
                    type: 'MOVE_MADE',
                    payload,
                }));
            }
        });
    }
    handleTimeUp(ws, roomId) {
        const room = this.rooms[roomId];
        if (!room)
            return;
        room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === ws_1.WebSocket.OPEN) {
                player.ws.send(JSON.stringify({
                    type: 'OPPONENT_TIME_UP',
                }));
            }
        });
    }
    handleRequestRematch(ws, roomId) {
        const room = this.rooms[roomId];
        if (!room)
            return;
        room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === ws_1.WebSocket.OPEN) {
                player.ws.send(JSON.stringify({
                    type: 'REMATCH_REQUESTED',
                }));
            }
        });
    }
    handleAcceptRematch(ws, roomId) {
        const room = this.rooms[roomId];
        if (!room)
            return;
        room.board = Array(6).fill(null).map(() => Array(7).fill(null));
        room.currentPlayer = 'red';
        room.moves = [];
        room.players.forEach((player) => {
            if (player.ws.readyState === ws_1.WebSocket.OPEN) {
                player.ws.send(JSON.stringify({
                    type: 'REMATCH_STARTED',
                }));
            }
        });
    }
    handleChatMessage(ws, roomId, payload) {
        const room = this.rooms[roomId];
        if (!room)
            return;
        const senderSymbol = room.players.find((p) => p.ws === ws)?.symbol || 'red';
        room.players.forEach((player) => {
            if (player.ws !== ws && player.ws.readyState === ws_1.WebSocket.OPEN) {
                player.ws.send(JSON.stringify({
                    type: 'CHAT_RECEIVED',
                    payload: {
                        sender: senderSymbol,
                        text: payload.text,
                    },
                }));
            }
        });
    }
    handleClientCleanup(ws) {
        for (const roomId of Object.keys(this.rooms)) {
            const room = this.rooms[roomId];
            const hasPlayer = room.players.some((p) => p.ws === ws);
            if (hasPlayer) {
                room.players = room.players.filter((p) => p.ws !== ws);
                if (room.players.length === 0) {
                    delete this.rooms[roomId];
                    console.log(`Room ${roomId} deleted (empty) via NestJS`);
                }
                else {
                    room.players.forEach((player) => {
                        if (player.ws.readyState === ws_1.WebSocket.OPEN) {
                            player.ws.send(JSON.stringify({
                                type: 'OPPONENT_DISCONNECTED',
                            }));
                        }
                    });
                    room.status = 'abandoned';
                }
            }
        }
    }
    generateRoomCode() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }
};
exports.GameGateway = GameGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", ws_1.Server)
], GameGateway.prototype, "server", void 0);
exports.GameGateway = GameGateway = __decorate([
    (0, websockets_1.WebSocketGateway)()
], GameGateway);
//# sourceMappingURL=game.gateway.js.map