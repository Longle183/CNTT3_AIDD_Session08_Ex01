const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const { createAppServer } = require('../src/server');

describe('Expense Tracker HTTP API', () => {
  let app;
  let baseUrl;

  before(async () => {
    app = createAppServer({ dbPath: ':memory:' });
    await new Promise((resolve) => {
      app.server.listen(0, '127.0.0.1', resolve);
    });
    const { port } = app.server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await app.close();
  });

  it('GET / serves the web UI and static assets', async () => {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get('content-type') || '', /text\/html/);
    const html = await htmlRes.text();
    assert.match(html, /Sổ Chi Tiêu Nhanh/);
    assert.match(html, /Lưu ý bản 0\.1/);

    const cssRes = await fetch(`${baseUrl}/styles.css`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('content-type') || '', /text\/css/);

    const jsRes = await fetch(`${baseUrl}/app.js`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get('content-type') || '', /javascript/);
  });

  it('GET /api/health returns ok: true', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
  });

  it('GET /api/expenses returns seeded expenses and totalAmount', async () => {
    const res = await fetch(`${baseUrl}/api/expenses`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.count, 4);
    assert.equal(data.expenses.length, 4);
    assert.equal(data.totalAmount, 270000);
  });

  it('POST /api/expenses validates input and creates a new expense', async () => {
    const badRes = await fetch(`${baseUrl}/api/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '', amount: -10, category: 'Ăn uống' }),
    });
    assert.equal(badRes.status, 400);
    const badBody = await badRes.json();
    assert.ok(badBody.error);

    const goodRes = await fetch(`${baseUrl}/api/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Trà đá', amount: 10000, category: 'Ăn uống' }),
    });
    assert.equal(goodRes.status, 201);
    const created = await goodRes.json();
    assert.equal(created.title, 'Trà đá');
    assert.equal(created.amount, 10000);

    const listRes = await fetch(`${baseUrl}/api/expenses?category=${encodeURIComponent('Ăn uống')}`);
    assert.equal(listRes.status, 200);
    const filtered = await listRes.json();
    assert.ok(filtered.expenses.every((item) => item.category === 'Ăn uống'));
    assert.equal(filtered.expenses[0].id, created.id);
  });

  it('DELETE /api/expenses/:id removes the expense and returns 404 on missing id', async () => {
    const createRes = await fetch(`${baseUrl}/api/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Vé xe buýt', amount: 7000, category: 'Di chuyển' }),
    });
    const created = await createRes.json();

    const delRes = await fetch(`${baseUrl}/api/expenses/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);
    const delBody = await delRes.json();
    assert.equal(delBody.deleted, true);

    const delAgain = await fetch(`${baseUrl}/api/expenses/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(delAgain.status, 404);
  });
});
