import { randomBytes, createHash, timingSafeEqual, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { transaction } from '../database/database.js';
import { requireValue, limiter } from './validation.js';

const derive = promisify(scrypt);
const ttl = 8 * 60 * 60 * 1000;
const secure = process.env.NODE_ENV === 'production';
const cookie = secure ? '__Host-tulip' : 'tulip';
const options = { path: '/', httpOnly: true, sameSite: 'strict', secure };
const digest = token => createHash('sha256').update(token).digest('hex');
const random = () => randomBytes(32).toString('hex');
const passwordKey = (password, salt) => derive(password, salt, 64, {
  N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024
});

// Local CLI only. No registration or password reset over HTTP.
export async function setupAdmin(db, username, password, reset = false) {
  requireValue(/^[a-zA-Z0-9._-]{3,40}$/.test(username), 'Kullanıcı adı 3–40 karakter olmalı. Latin harfleri, rakamlar ve . _ - kullanabilirsiniz.');
  requireValue(password.trim().length >= 14 && password.length <= 128, 'Parola 14–128 karakter olmalı.');
  const salt = random();
  const hash = salt + ':' + (await passwordKey(password, salt)).toString('hex');
  transaction(db, () => {
    const user = db.prepare('SELECT id FROM admins WHERE username=?').get(username);
    if (reset) {
      requireValue(user, 'Kullanıcı bulunamadı.');
      db.prepare('UPDATE admins SET password_hash=? WHERE id=?').run(hash, user.id);
      db.prepare('DELETE FROM sessions WHERE admin_id=?').run(user.id);
    } else {
      requireValue(!user, 'Kullanıcı adı zaten kayıtlı.');
      db.prepare('INSERT INTO admins(username,password_hash) VALUES(?,?)').run(username, hash);
    }
  });
}

function sessionKey(req) {
  const value = (req.get('cookie') || '').split(';').map(s => s.trim()).find(c => c.startsWith(cookie + '='));
  return digest(value?.slice(cookie.length + 1) || '');
}

export function session(db, req) {
  return db.prepare('SELECT admin_id FROM sessions WHERE token_hash=? AND expires_at>?')
    .get(sessionKey(req), Date.now());
}

export function authentication(router, db) {
  router.post('/login', limiter(8), async (req, res) => {
    const { username, password } = req.body || {};
    requireValue(typeof username === 'string' && username.length <= 40 &&
      typeof password === 'string' && password.length <= 128, 'Giriş bilgilerini kontrol edin.');
    const user = db.prepare('SELECT * FROM admins WHERE username=?').get(username);
    const [salt, hash] = user ? user.password_hash.split(':') : [random(), '00'.repeat(64)];
    const key = await passwordKey(password, salt);
    requireValue(timingSafeEqual(key, Buffer.from(hash, 'hex')) && user, 'Kullanıcı adı veya parola hatalı.', 401);
    const token = random();
    db.prepare('DELETE FROM sessions WHERE token_hash=? OR expires_at<=?').run(sessionKey(req), Date.now());
    db.prepare('INSERT INTO sessions(token_hash,admin_id,expires_at) VALUES(?,?,?)')
      .run(digest(token), user.id, Date.now() + ttl);
    res.cookie(cookie, token, { ...options, maxAge: ttl }).json({ ok: true });
  });
  router.use((req, res, next) => {
    requireValue(session(db, req), 'Lütfen yeniden giriş yapın.', 401);
    next();
  });
  router.post('/logout', (req, res) => {
    db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sessionKey(req));
    res.clearCookie(cookie, options).json({ ok: true });
  });
}
