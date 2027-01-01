import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const port = 19000 + Math.floor(Math.random() * 20000);
const server = spawn(process.execPath, ['backend/server.mjs'], {
  env: { ...process.env, PORT:String(port), KUPCOOK_DB:':memory:' },
  stdio: ['ignore','pipe','pipe']
});
let stderr = '';
server.stderr.on('data', chunk => { stderr += chunk.toString(); });
let cookie = '';
async function request(path, method = 'GET', data) {
  const res = await fetch('http://127.0.0.1:' + port + '/api' + path, {
    method, headers: { ...(cookie ? { Cookie:cookie } : {}), ...(data ? { 'Content-Type':'application/json' } : {}) },
    body: data ? JSON.stringify(data) : undefined
  });
  const next = res.headers.get('set-cookie');
  if (next) cookie = next.split(';')[0];
  return { status:res.status, data:await res.json() };
}
try {
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('error', reject);
    server.once('exit', code => reject(new Error('API exited: ' + code + ' ' + stderr)));
  });
  if (existsSync('frontend/dist/index.html')) {
    const page = await fetch('http://127.0.0.1:' + port + '/');
    assert.equal(page.status, 200);
    const html = await page.text();
    const script = html.match(/src="([^"]+\.js)"/)?.[1];
    assert.ok(script);
    assert.equal((await fetch('http://127.0.0.1:' + port + script)).status, 200);
  }
  const registration = await request('/auth/register', 'POST', { email:'test@example.com', password:'testpass123', name:'Автор' });
  assert.equal(registration.status, 200);
  const user = registration.data.user;
  assert.equal((await request('/auth/me')).data.user.id, user.id);
  const recipe = { category:'Супы', title_ru:'Шурпа', ingredients_ru:'Мясо\nКартофель', instructions_ru:'Сварить', is_public:true, frame_style:'stripe', image_ratio:1.5, image_zoom:1.2, image_x:30, image_y:70 };
  const created = await request('/recipes', 'POST', recipe);
  assert.equal(created.status, 201);
  const id = created.data.id;
  assert.equal((await request('/recipes/' + id)).data.frame_style, 'stripe');
  assert.equal((await request('/recipes/' + id)).data.image_ratio, 1.5);
  assert.equal((await request('/recipes')).data.length, 1);
  assert.equal((await request('/recipes/' + id, 'PUT', { ...recipe, is_public:false })).status, 200);
  assert.equal((await request('/recipes')).data.length, 0);
  assert.equal((await request('/recipes?mine=1')).data.length, 1);
  assert.equal((await request('/profile', 'PUT', { ...user, bio:'Готовлю дома' })).status, 200);
  assert.equal((await request('/profiles/' + user.id)).data.bio, 'Готовлю дома');
  assert.equal((await request('/recipes/' + id, 'DELETE')).status, 200);
  await request('/auth/logout', 'POST');
  cookie = '';
  assert.equal((await request('/auth/login', 'POST', { email:'test@example.com', password:'testpass123' })).status, 200);
  console.log('API: регистрация, вход, рецепты и профиль работают');
} finally { server.kill(); }
