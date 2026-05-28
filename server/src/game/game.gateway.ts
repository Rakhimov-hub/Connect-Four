import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { WebSocket, Server } from 'ws';

@WebSocketGateway()
export class GameGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private rooms: Record<string, any> = {};

  handleConnection(client: WebSocket) {
    console.log('New client connected to NestJS Gateway');

    // Навешиваем обработчик сообщений напрямую на вебсокет
    // Это позволяет нам использовать формат сообщений нашего фронтенда { type, roomId, payload }
    client.on('message', (message: string) => {
      this.processRawMessage(client, message);
    });
  }

  handleDisconnect(client: WebSocket) {
    console.log('Client disconnected from NestJS Gateway');
    this.handleClientCleanup(client);
  }

  private processRawMessage(client: WebSocket, message: string) {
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
    } catch (e) {
      console.error('Error processing websocket message:', e);
    }
  }

  private handleCreateRoom(ws: WebSocket, payload: any) {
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

    ws.send(
      JSON.stringify({
        type: 'ROOM_CREATED',
        roomId: newRoomId,
        payload: {
          symbol: 'red',
          settings: this.rooms[newRoomId].settings,
        },
      }),
    );
    console.log(`Room created via NestJS: ${newRoomId}`);
  }

  private handleJoinRoom(ws: WebSocket, roomId: string, payload: any) {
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

    // Сообщаем подключившемуся, что он играет за желтых
    ws.send(
      JSON.stringify({
        type: 'ROOM_JOINED',
        roomId,
        payload: {
          symbol: 'yellow',
          settings: room.settings,
          opponentName: room.players[0].name,
          opponentSkin: room.players[0].skin,
          opponentCity: room.players[0].city,
        },
      }),
    );

    // Уведомляем создателя комнаты
    room.players[0].ws.send(
      JSON.stringify({
        type: 'OPPONENT_JOINED',
        payload: {
          opponentName: payload.name || 'Anonymous',
          opponentSkin: payload.skin || 'classic',
          opponentCity: payload.city || 'Almaty',
        },
      }),
    );

    console.log(`Player joined room ${roomId} via NestJS`);
  }

  private handleMakeMove(ws: WebSocket, roomId: string, payload: any) {
    const room = this.rooms[roomId];
    if (!room) return;

    room.moves.push(payload);
    room.currentPlayer = room.currentPlayer === 'red' ? 'yellow' : 'red';

    // Передаем ход второму игроку
    room.players.forEach((player: any) => {
      if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(
          JSON.stringify({
            type: 'MOVE_MADE',
            payload,
          }),
        );
      }
    });
  }

  private handleTimeUp(ws: WebSocket, roomId: string) {
    const room = this.rooms[roomId];
    if (!room) return;

    room.players.forEach((player: any) => {
      if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(
          JSON.stringify({
            type: 'OPPONENT_TIME_UP',
          }),
        );
      }
    });
  }

  private handleRequestRematch(ws: WebSocket, roomId: string) {
    const room = this.rooms[roomId];
    if (!room) return;

    room.players.forEach((player: any) => {
      if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(
          JSON.stringify({
            type: 'REMATCH_REQUESTED',
          }),
        );
      }
    });
  }

  private handleAcceptRematch(ws: WebSocket, roomId: string) {
    const room = this.rooms[roomId];
    if (!room) return;

    room.board = Array(6).fill(null).map(() => Array(7).fill(null));
    room.currentPlayer = 'red';
    room.moves = [];

    room.players.forEach((player: any) => {
      if (player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(
          JSON.stringify({
            type: 'REMATCH_STARTED',
          }),
        );
      }
    });
  }

  private handleChatMessage(ws: WebSocket, roomId: string, payload: any) {
    const room = this.rooms[roomId];
    if (!room) return;

    const senderSymbol = room.players.find((p: any) => p.ws === ws)?.symbol || 'red';

    room.players.forEach((player: any) => {
      if (player.ws !== ws && player.ws.readyState === WebSocket.OPEN) {
        player.ws.send(
          JSON.stringify({
            type: 'CHAT_RECEIVED',
            payload: {
              sender: senderSymbol,
              text: payload.text,
            },
          }),
        );
      }
    });
  }

  private handleClientCleanup(ws: WebSocket) {
    for (const roomId of Object.keys(this.rooms)) {
      const room = this.rooms[roomId];
      const hasPlayer = room.players.some((p: any) => p.ws === ws);
      if (hasPlayer) {
        room.players = room.players.filter((p: any) => p.ws !== ws);
        if (room.players.length === 0) {
          delete this.rooms[roomId];
          console.log(`Room ${roomId} deleted (empty) via NestJS`);
        } else {
          room.players.forEach((player: any) => {
            if (player.ws.readyState === WebSocket.OPEN) {
              player.ws.send(
                JSON.stringify({
                  type: 'OPPONENT_DISCONNECTED',
                }),
              );
            }
          });
          room.status = 'abandoned';
        }
      }
    }
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}
