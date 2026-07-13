const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function sameJson(actual, expected) {
  assert.equal(JSON.stringify(actual), JSON.stringify(expected));
}

function loadApp() {
  const htmlPath = path.join(__dirname, '..', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const match = html.match(/<script id="todo-app-logic">([\s\S]*?)<\/script>/);
  assert.ok(match, 'index.html should include script#todo-app-logic');

  const sandbox = {
    window: {},
    crypto: { randomUUID: () => `id-${Math.random().toString(16).slice(2)}` },
    Date,
    console,
  };
  sandbox.window.crypto = sandbox.crypto;
  vm.createContext(sandbox);
  vm.runInContext(match[1], sandbox);
  assert.ok(sandbox.window.TodoApp, 'TodoApp API should be exposed');
  return sandbox.window.TodoApp;
}

function memoryStorage(seed = {}) {
  const store = { ...seed };
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key, value) {
      store[key] = String(value);
    },
    removeItem(key) {
      delete store[key];
    },
    dump() {
      return { ...store };
    },
  };
}

test('new day keeps task templates and clears the new day completion state', () => {
  const app = loadApp();
  const storage = memoryStorage({
    tasks: JSON.stringify([{ id: 'task-1', title: '阅读', createdAt: '2026-06-27T08:00:00.000Z' }]),
    completedByDate: JSON.stringify({ '2026-06-27': { 'task-1': true }, '2026-06-28': { 'task-1': true } }),
    lastOpenedDate: '2026-06-27',
  });

  const state = app.loadState(storage, '2026-06-28');

  assert.equal(state.tasks.length, 1);
  sameJson(state.completedToday, {});
  assert.equal(storage.getItem('lastOpenedDate'), '2026-06-28');
  sameJson(JSON.parse(storage.getItem('completedByDate')), { '2026-06-27': { 'task-1': true } });
});

test('task lifecycle supports add, complete, delete, and all-complete detection', () => {
  const app = loadApp();
  const storage = memoryStorage();
  let state = app.loadState(storage, '2026-06-28');

  state = app.addTask(state, '  写日报  ', '2026-06-28T09:00:00.000Z', () => 'task-1');
  assert.equal(state.tasks[0].title, '写日报');
  assert.equal(app.getStats(state).isAllComplete, false);

  state = app.toggleTask(state, 'task-1', true);
  sameJson(state.completedToday, { 'task-1': true });
  assert.equal(app.getStats(state).isAllComplete, true);

  state = app.deleteTask(state, 'task-1');
  assert.equal(state.tasks.length, 0);
  sameJson(state.completedToday, {});
  assert.equal(app.getStats(state).isAllComplete, false);
});

test('completing all tasks records one completed day and awards a title by range', () => {
  const app = loadApp();
  const storage = memoryStorage();
  let state = app.loadState(storage, '2026-06-28');

  state = app.addTask(state, '训练', '2026-06-28T09:00:00.000Z', () => 'task-1');
  state = app.toggleTask(state, 'task-1', true);
  state = app.syncCompletionDay(state);

  sameJson(state.completedDays, { '2026-06-28': true });
  assert.equal(app.getAchievement(state).completedDaysCount, 1);
  assert.equal(app.getAchievement(state).title, '启程者');

  state = app.toggleTask(state, 'task-1', false);
  state = app.syncCompletionDay(state);

  sameJson(state.completedDays, {});
  assert.equal(app.getAchievement(state).completedDaysCount, 0);
  assert.equal(app.getAchievement(state).title, '尚未解锁');
});

test('achievement title advances across completed day ranges', () => {
  const app = loadApp();
  const storage = memoryStorage({
    completedDays: JSON.stringify({
      '2026-06-01': true,
      '2026-06-02': true,
      '2026-06-03': true,
      '2026-06-04': true,
      '2026-06-05': true,
      '2026-06-06': true,
      '2026-06-07': true,
    }),
  });

  const state = app.loadState(storage, '2026-06-28');
  const achievement = app.getAchievement(state);

  assert.equal(achievement.completedDaysCount, 7);
  assert.equal(achievement.title, '节奏掌控者');
  assert.equal(achievement.range, '7-13 天');
});
