// Direkte Verbindung zwischen den Geräten über WebRTC (PeerJS). Der öffentliche
// PeerJS-Server vermittelt nur den Kontakt, danach läuft das Spiel beim Host.

const PREFIX = 'quiz-duell-runde-v1-';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const PING = 2500;
const SILENT = 11000;

export const newCode = () => Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
export const cleanCode = (t) => String(t || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

const makePeer = (id) => (id ? new window.Peer(id, { debug: 0 }) : new window.Peer({ debug: 0 }));
const send = (conn, msg) => { try { if (conn && conn.open) conn.send(msg); } catch { /* Verbindung ist gerade weg */ } };

export class HostNet {
  constructor({ code, resume = false, onReady, onMessage, onGone, onError }) {
    Object.assign(this, { code, resume, onReady, onMessage, onGone, onError });
    this.conns = new Set();
    this.tries = 0;
    this.open();
    // Zurück aus dem Hintergrund (iPad als Host): sofort wieder erreichbar sein.
    this.wake = () => { if (document.visibilityState === 'visible' && this.peer?.disconnected && !this.peer.destroyed) { try { this.peer.reconnect(); } catch { /* egal */ } } };
    document.addEventListener('visibilitychange', this.wake);
    this.timer = setInterval(() => {
      const now = Date.now();
      for (const c of this.conns) if (now - c.seen > SILENT) this.drop(c);
      if (this.peer && this.peer.disconnected && !this.peer.destroyed) { try { this.peer.reconnect(); } catch { /* gleich nochmal */ } }
    }, 2000);
  }

  open() {
    const peer = this.peer = makePeer(PREFIX + this.code);
    peer.on('open', () => {
      this.tries = 0;
      // Ab jetzt kennen die anderen diesen Code: nie mehr still einen neuen nehmen.
      this.resume = true;
      this.onReady(this.code);
    });
    peer.on('connection', (conn) => {
      conn.seen = Date.now();
      this.conns.add(conn);
      conn.on('data', (msg) => {
        conn.seen = Date.now();
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'ping') return send(conn, { t: 'pong' });
        this.onMessage(conn, msg);
      });
      conn.on('close', () => this.drop(conn));
      conn.on('error', () => this.drop(conn));
    });
    peer.on('error', (e) => {
      if (this.closed) return;
      if (e.type === 'unavailable-id') {
        peer.destroy();
        // Der Server hält den alten Eintrag noch kurz fest (z. B. nach Standby): warten.
        if (this.resume && this.tries++ < 40) return void setTimeout(() => !this.closed && this.open(), 2000);
        if (!this.resume) { this.code = newCode(); return this.open(); }
      }
      if (['network', 'server-error', 'socket-error', 'socket-closed'].includes(e.type) && this.tries++ < 20) {
        if (peer.destroyed) setTimeout(() => !this.closed && this.open(), 2000);
        if (this.tries === 2) this.onError('Der Vermittlungsserver ist gerade nicht erreichbar. Ich versuche es weiter …');
        return;
      }
      if (e.type === 'browser-incompatible') this.onError('Dieser Browser kann keine Online-Räume. Nimm bitte Safari, Chrome, Edge oder Firefox.');
    });
  }

  drop(conn) {
    if (!this.conns.delete(conn)) return;
    try { conn.close(); } catch { /* schon zu */ }
    this.onGone(conn);
  }

  send(conn, msg) { send(conn, msg); }
  broadcast(msg) { for (const c of this.conns) if (c.pid) send(c, msg); }
  close() { this.closed = true; clearInterval(this.timer); document.removeEventListener('visibilitychange', this.wake); this.peer?.destroy(); }
}

export class ClientNet {
  constructor({ code, hello, onMessage, onStatus }) {
    Object.assign(this, { code, hello, onMessage, onStatus });
    this.seen = 0;
    this.fails = 0;
    this.misses = 0;
    this.ever = false;
    this.open();
    this.timer = setInterval(() => {
      send(this.conn, { t: 'ping' });
      if (this.conn?.open && Date.now() - this.seen > SILENT) this.retry();
    }, PING);
    this.wake = () => {
      if (document.visibilityState !== 'visible') return;
      send(this.conn, { t: 'ping' });
      if (this.ever && Date.now() - this.seen > 6000) this.retry();
    };
    document.addEventListener('visibilitychange', this.wake);
  }

  open() {
    if (this.closed) return;
    clearTimeout(this.waiting);
    this.peer?.destroy();
    const peer = this.peer = makePeer();
    // Klappt gar nichts, nach 12 s neu versuchen.
    this.waiting = setTimeout(() => this.retry(), 12000);
    peer.on('open', () => {
      if (peer !== this.peer) return;
      const conn = this.conn = peer.connect(PREFIX + this.code, { reliable: true, serialization: 'json' });
      conn.on('open', () => {
        clearTimeout(this.waiting);
        this.seen = Date.now();
        this.ever = true;
        this.fails = 0;
        this.misses = 0;
        this.onStatus('on');
        send(conn, this.hello());
      });
      conn.on('data', (msg) => {
        this.seen = Date.now();
        if (msg && msg.t !== 'pong') this.onMessage(msg);
      });
      conn.on('close', () => { if (conn === this.conn) this.retry(); });
    });
    peer.on('error', (e) => {
      if (peer !== this.peer || this.closed) return;
      // Raum nicht gefunden: Oft ist nur der Host-Bildschirm kurz aus oder
      // im Hintergrund. Eine Weile weitersuchen, bevor wir aufgeben.
      if (e.type === 'peer-unavailable' && !this.ever) {
        this.since ||= Date.now();
        if (++this.misses >= 8 || Date.now() - this.since > 30000) return this.onStatus('missing');
        this.onStatus('search');
        clearTimeout(this.waiting);
        this.waiting = setTimeout(() => this.open(), 2500);
        return;
      }
      this.retry();
    });
  }

  retry() {
    if (this.closed || this.retrying) return;
    this.retrying = true;
    this.fails++;
    if (!this.ever && this.fails >= 6) { this.retrying = false; return this.onStatus('failed'); }
    this.onStatus('off');
    setTimeout(() => { this.retrying = false; this.open(); }, Math.min(800 * this.fails, 4000));
  }

  send(msg) { send(this.conn, msg); }
  close() {
    this.closed = true;
    clearInterval(this.timer);
    clearTimeout(this.waiting);
    document.removeEventListener('visibilitychange', this.wake);
    this.peer?.destroy();
  }
}
