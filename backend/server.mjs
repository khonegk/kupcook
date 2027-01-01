import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scryptSync, timingSafeEqual, randomUUID } from 'node:crypto';

const root = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(root, 'data'), { recursive: true });
const db = new DatabaseSync(process.env.KUPCOOK_DB || join(root, 'data', 'kupcook.sqlite3'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL,
    display_name TEXT NOT NULL, bio TEXT DEFAULT '', avatar_url TEXT DEFAULT '',
    cover_url TEXT DEFAULT '', social_instagram TEXT DEFAULT '', social_youtube TEXT DEFAULT '',
    social_tiktok TEXT DEFAULT '', social_telegram TEXT DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS recipes (
    id TEXT PRIMARY KEY, user_id TEXT NOT NULL, category TEXT NOT NULL,
    title_ru TEXT, ingredients_ru TEXT, instructions_ru TEXT,
    title_en TEXT, ingredients_en TEXT, instructions_en TEXT,
    image_url TEXT DEFAULT '', is_public INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
`);
if (!db.prepare('PRAGMA table_info(recipes)').all().some(c => c.name === 'frame_style'))
  db.exec("ALTER TABLE recipes ADD COLUMN frame_style TEXT NOT NULL DEFAULT 'scallop'");
for (const [name, definition] of [['image_ratio','REAL NOT NULL DEFAULT 1'],['image_zoom','REAL NOT NULL DEFAULT 1'],['image_x','REAL NOT NULL DEFAULT 50'],['image_y','REAL NOT NULL DEFAULT 50']]) {
  if (!db.prepare('PRAGMA table_info(recipes)').all().some(c => c.name === name))
    db.exec('ALTER TABLE recipes ADD COLUMN ' + name + ' ' + definition);
}
const publicUser = u => u && Object.fromEntries(Object.entries(u).filter(([k]) => k !== 'password' && k !== 'email'));
const sessionUser = req => {
  const token = (req.headers.cookie || '').split('; ').find(x => x.startsWith('kupcook_session='))?.split('=')[1];
  return token ? db.prepare('SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?').get(token, Date.now()) : null;
};
function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}
function matches(password, stored) {
  const [salt, hash] = stored.split(':');
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, 'hex'));
}
function startSession(res, id) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(token, id, Date.now() + 30 * 86400000);
  res.setHeader('Set-Cookie', 'kupcook_session=' + token + '; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000');
}
function send(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}
async function body(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 24_000_000) throw new Error('Слишком большой файл');
  }
  return raw ? JSON.parse(raw) : {};
}
const recipeFields = ['category','title_ru','ingredients_ru','instructions_ru','title_en','ingredients_en','instructions_en','image_url','is_public','frame_style','image_ratio','image_zoom','image_x','image_y'];
const profileFields = ['display_name','bio','avatar_url','cover_url','social_instagram','social_youtube','social_tiktok','social_telegram'];
function cleanRecipe(b) {
  const r = Object.fromEntries(recipeFields.map(k => [k, k === 'is_public' ? Number(!!b[k]) : String(b[k] || '').trim()]));
  if (!['scallop','double','stripe','corner','plain'].includes(r.frame_style)) r.frame_style = 'scallop';
  for (const [key, min, max, fallback] of [['image_ratio',1,1.8,1],['image_zoom',1,3,1],['image_x',0,100,50],['image_y',0,100,50]]) {
    const n = b[key] == null ? fallback : Number(b[key]);
    r[key] = Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  }
  r.category ||= 'Разное';
  for (const lang of ['ru','en']) {
    const count = ['title','ingredients','instructions'].filter(k => r[k + '_' + lang]).length;
    if (count && count !== 3) throw new Error('Заполните название, ингредиенты и шаги для каждой версии');
  }
  if (!r.title_ru && !r.title_en) throw new Error('Заполните хотя бы одну языковую версию');
  return r;
}
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    const method = req.method;
    if (!path.startsWith('/api/')) {
      const dist = resolve(root, '../frontend/dist');
      const file = resolve(dist, '.' + decodeURIComponent(path));
      if (file.startsWith(dist + '/') || file.startsWith(dist + '\\')) {
        if (existsSync(file) && extname(file)) {
          const types = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg' };
          res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
          return res.end(readFileSync(file));
        }
      }
      if (existsSync(join(dist, 'index.html'))) {
        res.writeHead(200, { 'Content-Type':'text/html; charset=utf-8' });
        return res.end(readFileSync(join(dist, 'index.html')));
      }
      return send(res, 404, { error: 'Запустите frontend через npm run dev' });
    }
    const me = sessionUser(req);
    if (path === '/api/auth/me' && method === 'GET') return send(res, 200, { user: publicUser(me) || null });
    if ((path === '/api/auth/register' || path === '/api/auth/login') && method === 'POST') {
      const b = await body(req);
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 6)
        return send(res, 400, { error:'Укажите email и пароль от 6 символов' });
      let user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
      if (path.endsWith('register')) {
        if (user) return send(res, 409, { error:'Этот email уже используется' });
        const id = randomUUID();
        db.prepare('INSERT INTO users (id,email,password,display_name) VALUES (?,?,?,?)')
          .run(id, email, passwordHash(password), String(b.name || '').trim() || email.split('@')[0]);
        user = db.prepare('SELECT * FROM users WHERE id=?').get(id);
      } else if (!user || !matches(password, user.password)) return send(res, 401, { error:'Неверный email или пароль' });
      startSession(res, user.id);
      return send(res, 200, { user: publicUser(user) });
    }
    if (path === '/api/auth/logout' && method === 'POST') {
      const token = (req.headers.cookie || '').split('; ').find(x => x.startsWith('kupcook_session='))?.split('=')[1];
      if (token) db.prepare('DELETE FROM sessions WHERE token=?').run(token);
      res.setHeader('Set-Cookie', 'kupcook_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
      return send(res, 200, { ok:true });
    }
    if (path === '/api/profiles' && method === 'GET')
      return send(res, 200, db.prepare('SELECT * FROM users').all().map(publicUser));
    if (path.startsWith('/api/profiles/') && method === 'GET') {
      const user = db.prepare('SELECT * FROM users WHERE id=?').get(path.split('/').pop());
      return send(res, user ? 200 : 404, user ? publicUser(user) : { error:'Профиль не найден' });
    }
    if (path === '/api/profile' && method === 'PUT' && me) {
      const b = await body(req);
      if (!String(b.display_name || '').trim()) return send(res, 400, { error:'Укажите имя' });
      db.prepare('UPDATE users SET ' + profileFields.map(k => k + '=?').join(',') + ' WHERE id=?')
        .run(...profileFields.map(k => String(b[k] || '').trim()), me.id);
      return send(res, 200, { user:publicUser(db.prepare('SELECT * FROM users WHERE id=?').get(me.id)) });
    }
    if (path === '/api/recipes' && method === 'GET') {
      const own = url.searchParams.get('mine') === '1' && me;
      const rows = own
        ? db.prepare('SELECT * FROM recipes WHERE user_id=? ORDER BY created_at DESC').all(me.id)
        : db.prepare('SELECT * FROM recipes WHERE is_public=1 ORDER BY created_at DESC').all();
      return send(res, 200, rows);
    }
    if (path === '/api/recipes' && method === 'POST' && me) {
      const r = cleanRecipe(await body(req)), id = randomUUID(), now = new Date().toISOString();
      db.prepare('INSERT INTO recipes (id,user_id,' + recipeFields.join(',') + ',created_at,updated_at) VALUES (' + Array(recipeFields.length + 4).fill('?').join(',') + ')')
        .run(id, me.id, ...recipeFields.map(k => r[k]), now, now);
      return send(res, 201, { id });
    }
    if (path.startsWith('/api/recipes/')) {
      const id = path.split('/').pop();
      const r = db.prepare('SELECT * FROM recipes WHERE id=?').get(id);
      if (!r || (!r.is_public && r.user_id !== me?.id)) return send(res, 404, { error:'Рецепт не найден' });
      if (method === 'GET') return send(res, 200, r);
      if (!me || r.user_id !== me.id) return send(res, 403, { error:'Нет доступа' });
      if (method === 'DELETE') {
        db.prepare('DELETE FROM recipes WHERE id=?').run(id);
        return send(res, 200, { ok:true });
      }
      if (method === 'PUT') {
        const values = cleanRecipe(await body(req));
        db.prepare('UPDATE recipes SET ' + recipeFields.map(k => k + '=?').join(',') + ',updated_at=? WHERE id=?')
          .run(...recipeFields.map(k => values[k]), new Date().toISOString(), id);
        return send(res, 200, { id });
      }
    }
    return send(res, 404, { error:'Страница не найдена или требуется вход' });
  } catch (error) {
    return send(res, 400, { error: error.message || 'Ошибка запроса' });
  }
});
const port = Number(process.env.PORT || 8000);
server.listen(port, '127.0.0.1', () => console.log('Kupcook API: http://127.0.0.1:' + port));
