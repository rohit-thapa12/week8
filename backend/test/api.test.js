import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { app } from '../src/app.js';
import { Task } from '../src/models/Task.js';
import { User } from '../src/models/User.js';

process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256';
let mongod, server, base, token;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri(), { serverSelectionTimeoutMS: 500 });
  server = app.listen(0);
  base = `http://localhost:${server.address().port}/api`;
  await User.init(); // builds the unique email index
  token = (await signUp('mia@example.com')).body.token;
});

beforeEach(() => Task.deleteMany());

after(async () => {
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
});

const signUp = (email) =>
  request('POST', '/auth/signup', { name: 'Mia', email, password: 'correct horse' });

const call = (method, path = '', body) =>
  request(method, `/tasks${path}`, body, { Authorization: `Bearer ${token}` });

async function request(method, path, body, headers) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : null };
}

test('POST creates a trimmed task with defaults', async () => {
  const { status, body } = await call('POST', '', { title: '  Buy milk ', dueDate: '2026-12-31' });
  assert.equal(status, 201);
  assert.match(body.id, /^[a-f\d]{24}$/);
  assert.equal(body.title, 'Buy milk');
  assert.equal(body.isCompleted, false);
  assert.equal(body.dueDate, '2026-12-31T00:00:00.000Z');
  assert.ok(body.createdAt && body.updatedAt);
  assert.ok(!('_id' in body));
});

test('POST rejects invalid payloads and saves nothing', async () => {
  const invalid = [
    [undefined, 'title'],
    [[], 'title'],
    [{}, 'title'],
    [{ title: '   ' }, 'title'],
    [{ title: 42 }, 'title'],
    [{ title: 'x'.repeat(101) }, 'title'],
    [{ title: 'ok', description: { a: 1 } }, 'description'],
    [{ title: 'ok', isCompleted: 'yes' }, 'isCompleted'],
    [{ title: 'ok', isCompleted: null }, 'isCompleted'],
    [{ title: 'ok', dueDate: '2026-02-31' }, 'dueDate'],
    [{ title: 'ok', dueDate: 'soon' }, 'dueDate'],
    [{ title: 'ok', dueDate: 5 }, 'dueDate'],
  ];
  for (const [payload, field] of invalid) {
    const { status, body } = await call('POST', '', payload);
    assert.equal(status, 400, JSON.stringify(payload));
    assert.ok(body.details[field], JSON.stringify(payload));
  }
  assert.equal((await call('POST', '', '{"title": ')).status, 400);
  assert.equal(await Task.countDocuments(), 0);
});

test('GET lists all tasks and filters by completion', async () => {
  await call('POST', '', { title: 'Open' });
  await call('POST', '', { title: 'Done', isCompleted: true });
  assert.equal((await call('GET')).body.length, 2);
  assert.deepEqual((await call('GET', '?completed=true')).body.map((t) => t.title), ['Done']);
  assert.deepEqual((await call('GET', '?completed=false')).body.map((t) => t.title), ['Open']);
  assert.equal((await call('GET', '?completed=maybe')).status, 400);
});

test('PATCH changes only the fields sent and validates them', async () => {
  const { id, createdAt } = (await call('POST', '', { title: 'Old', dueDate: '2026-12-31' })).body;
  const { status, body } = await call('PATCH', `/${id}`, {
    isCompleted: true,
    dueDate: null,
    id: 'x',
    _id: 'x',
    owner: '0123456789abcdef01234567',
    createdAt: '2000-01-01',
  });
  assert.equal(status, 200);
  assert.deepEqual(
    [body.id, body.title, body.isCompleted, body.dueDate, body.createdAt],
    [id, 'Old', true, null, createdAt],
  );
  assert.equal((await call('PATCH', `/${id}`, { title: '' })).status, 400);
  assert.equal((await call('PATCH', `/${id}`, {})).status, 400);
  assert.equal((await call('GET', `/${id}`)).body.title, 'Old');
});

test('DELETE removes the task', async () => {
  const { id } = (await call('POST', '', { title: 'Temporary' })).body;
  assert.equal((await call('DELETE', `/${id}`)).status, 204);
  assert.equal((await call('GET', `/${id}`)).status, 404);
});

test('unknown and malformed ids return a JSON 404', async () => {
  for (const id of ['0123456789abcdef01234567', 'not-an-id']) {
    for (const method of ['GET', 'PATCH', 'DELETE']) {
      const { status, body } = await call(method, `/${id}`, method === 'GET' ? undefined : { title: 'x' });
      assert.equal(status, 404);
      assert.deepEqual(body, { error: 'Task not found' });
    }
  }
});

test('signup validates every field, hides the hash and refuses a used email', async () => {
  const invalid = await request('POST', '/auth/signup', { name: ' ', email: 'nope', password: 'short' });
  assert.equal(invalid.status, 400);
  assert.deepEqual(Object.keys(invalid.body.details).sort(), ['email', 'name', 'password']);

  const { status, body } = await signUp('New@Example.com');
  assert.equal(status, 201);
  assert.deepEqual(Object.keys(body.user).sort(), ['email', 'id', 'name']);
  assert.equal((await signUp('new@example.com')).status, 409);

  const saved = await User.findOne({ email: 'new@example.com' });
  assert.match(saved.passwordHash, /^\$2[ab]\$12\$/);
});

test('login accepts only the right password', async () => {
  const logIn = (email, password) => request('POST', '/auth/login', { email, password });
  assert.equal((await logIn('MIA@example.com', 'correct horse')).status, 200);
  assert.equal((await logIn('mia@example.com', 'wrong horse')).status, 401);
  assert.equal((await logIn('nobody@example.com', 'correct horse')).status, 401);
  assert.equal((await logIn({ $ne: null }, 'correct horse')).status, 400);
});

test('the HttpOnly cookie restores a session but cannot open the task routes', async () => {
  const res = await request('POST', '/auth/login', { email: 'mia@example.com', password: 'correct horse' });
  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Strict/);

  const cookie = { Cookie: setCookie.split(';')[0] };
  assert.equal((await request('GET', '/auth/session', undefined, cookie)).body.user.email, 'mia@example.com');
  assert.equal((await request('GET', '/tasks', undefined, cookie)).status, 401);
  assert.equal((await request('GET', '/auth/session')).status, 204);
  assert.match((await request('POST', '/auth/logout')).headers.get('set-cookie'), /1970/);
});

test('missing, forged, unsigned and expired tokens are refused', async () => {
  const { sub } = jwt.decode(token);
  const secret = process.env.JWT_SECRET;
  const tokens = [
    'nonsense',
    jwt.sign({ sub }, 'another-secret-that-is-long-enough-too'),
    jwt.sign({ sub }, null, { algorithm: 'none' }),
    jwt.sign({ sub }, secret, { expiresIn: -1 }),
  ];
  assert.equal((await request('GET', '/tasks')).status, 401);
  for (const bad of tokens) {
    const { status } = await request('GET', '/tasks', undefined, { Authorization: `Bearer ${bad}` });
    assert.equal(status, 401, bad);
  }
});

test('one user can never reach the tasks of another', async () => {
  const { id } = (await call('POST', '', { title: 'Private' })).body;
  const other = { Authorization: `Bearer ${(await signUp('sam@example.com')).body.token}` };
  assert.deepEqual((await request('GET', '/tasks', undefined, other)).body, []);
  assert.equal((await request('GET', `/tasks/${id}`, undefined, other)).status, 404);
  assert.equal((await request('PATCH', `/tasks/${id}`, { title: 'Mine' }, other)).status, 404);
  assert.equal((await request('DELETE', `/tasks/${id}`, undefined, other)).status, 404);
  assert.equal((await call('GET', `/${id}`)).body.title, 'Private');
});

// Keep this test last: it cuts the database connection.
test('a lost database returns a clean 500 without internal details', async (t) => {
  t.mock.method(console, 'error', () => {});
  await mongod.stop();
  const { status, body } = await call('GET');
  assert.equal(status, 500);
  assert.deepEqual(body, { error: 'Something went wrong on the server. Please try again.' });
});
