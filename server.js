const express = require('express');
const http = require('http');
const path = require('path');
const { Server, Room } = require('@colyseus/core');
const { WebSocketTransport } = require('@colyseus/ws-transport');
const { Schema, MapSchema, type } = require('@colyseus/schema');

class Player extends Schema {
  constructor() {
    super();
    this.name = 'Piloto'; this.x = 0; this.z = 0;
    this.rotation = 0; this.lean = 0; this.walking = false;
  }
}
type('string')(Player.prototype, 'name');
type('number')(Player.prototype, 'x');
type('number')(Player.prototype, 'z');
type('number')(Player.prototype, 'rotation');
type('number')(Player.prototype, 'lean');
type('boolean')(Player.prototype, 'walking');

class GameState extends Schema {
  constructor() { super(); this.players = new MapSchema(); }
}
type({ map: Player })(GameState.prototype, 'players');

function clean(value, max) {
  return String(value == null ? '' : value).replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, max);
}
function number(value, min, max) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 0;
}

class GrauRoom extends Room {
  onCreate(options) {
    this.setState(new GameState());
    this.maxClients = 32;
    this.roomCode = clean(options.roomCode || 'PUBLIC', 12).toUpperCase() || 'PUBLIC';
    this.messages = [];
    this.setMetadata({ roomCode: this.roomCode });
    this.onMessage('move', (client, data = {}) => {
      const p = this.state.players.get(client.sessionId);
      if (!p || !data || typeof data !== 'object') return;
      p.x = number(data.x, -10000, 10000);
      p.z = number(data.z, -10000, 10000);
      p.rotation = number(data.rotation, -1000, 1000);
      p.lean = number(data.lean, -90, 90);
      p.walking = !!data.walking;
      if (typeof data.name === 'string') p.name = clean(data.name, 18) || p.name;
    });
    this.onMessage('chat', (client, data = {}) => {
      const p = this.state.players.get(client.sessionId);
      const message = clean(data.text, 120);
      if (!p || !message) return;
      const item = { name: p.name, text: message };
      this.messages.push(item);
      if (this.messages.length > 30) this.messages.shift();
      this.broadcast('chat', item);
    });
  }
  onJoin(client, options = {}) {
    const p = new Player();
    p.name = clean(options.nickname, 18) || 'Piloto';
    this.state.players.set(client.sessionId, p);
    client.send('history', this.messages);
    this.broadcast('sys', { text: p.name + ' entrou na sala.' });
  }
  onLeave(client) {
    const p = this.state.players.get(client.sessionId);
    this.state.players.delete(client.sessionId);
    this.broadcast('sys', { text: (p ? p.name : 'Piloto') + ' saiu da sala.' });
  }
}

const app = express();
app.get('/healthz', (_req, res) => res.json({ ok: true, service: 'grau-brasil-online' }));
app.use(express.static(__dirname));
app.get('/', (_req, res) => res.sendFile(path.join(__dirname, 'index.html')));
const server = http.createServer(app);
const gameServer = new Server({ transport: new WebSocketTransport({ server }) });
gameServer.define('grau', GrauRoom).filterBy(['roomCode']);
const port = Number(process.env.PORT || 2567);
server.listen(port, '0.0.0.0', () => console.log('Grau Brasil Online ouvindo na porta ' + port));
