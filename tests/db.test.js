const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createExpenseStore, CATEGORIES } = require('../src/db');

describe('SQLite Expense Store', () => {
  it('seeds 4 sample expenses when initialized on an empty database', () => {
    const store = createExpenseStore(':memory:');
    try {
      const result = store.listExpenses();
      assert.equal(result.count, 4);
      assert.equal(result.expenses.length, 4);
      assert.ok(result.totalAmount > 0);
      assert.deepEqual(result.categories, CATEGORIES);
    } finally {
      store.close();
    }
  });

  it('creates a new expense and returns it at the top of the list', () => {
    const store = createExpenseStore(':memory:');
    try {
      const before = store.listExpenses();
      const created = store.createExpense({
        title: 'Bánh mì sáng',
        amount: 25000,
        category: 'Ăn uống',
      });

      assert.ok(created.id > 0);
      assert.equal(created.title, 'Bánh mì sáng');
      assert.equal(created.amount, 25000);
      assert.equal(created.category, 'Ăn uống');

      const after = store.listExpenses();
      assert.equal(after.count, before.count + 1);
      assert.equal(after.totalAmount, before.totalAmount + 25000);
      assert.equal(after.expenses[0].id, created.id);
    } finally {
      store.close();
    }
  });

  it('rejects invalid expense inputs with clear validation errors', () => {
    const store = createExpenseStore(':memory:');
    try {
      assert.throws(
        () => store.createExpense({ title: '   ', amount: 10000, category: 'Ăn uống' }),
        /Tên khoản chi/
      );
      assert.throws(
        () => store.createExpense({ title: 'Cà phê', amount: 0, category: 'Ăn uống' }),
        /Số tiền/
      );
      assert.throws(
        () => store.createExpense({ title: 'Cà phê', amount: -5000, category: 'Ăn uống' }),
        /Số tiền/
      );
      assert.throws(
        () => store.createExpense({ title: 'Cà phê', amount: 20000, category: 'Không hợp lệ' }),
        /Danh mục/
      );
    } finally {
      store.close();
    }
  });

  it('filters expenses by category and recalculates totalAmount', () => {
    const store = createExpenseStore(':memory:');
    try {
      const food = store.listExpenses('Ăn uống');
      assert.ok(food.count >= 1);
      assert.ok(food.expenses.every((item) => item.category === 'Ăn uống'));
      const expectedTotal = food.expenses.reduce((sum, item) => sum + item.amount, 0);
      assert.equal(food.totalAmount, expectedTotal);
    } finally {
      store.close();
    }
  });

  it('deletes an existing expense and returns false for unknown id', () => {
    const store = createExpenseStore(':memory:');
    try {
      const before = store.listExpenses();
      const target = before.expenses[0];

      assert.equal(store.deleteExpense(target.id), true);
      assert.equal(store.deleteExpense(target.id), false);

      const after = store.listExpenses();
      assert.equal(after.count, before.count - 1);
      assert.equal(after.totalAmount, before.totalAmount - target.amount);
    } finally {
      store.close();
    }
  });

  it('persists data across reopen when using a real SQLite file path', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'expense-db-'));
    const dbPath = path.join(tmpDir, 'nested', 'app.sqlite');
    try {
      const store1 = createExpenseStore(dbPath);
      store1.createExpense({ title: 'Gửi xe', amount: 5000, category: 'Di chuyển' });
      store1.close();

      assert.equal(fs.existsSync(dbPath), true);

      const store2 = createExpenseStore(dbPath);
      const result = store2.listExpenses();
      assert.equal(result.count, 5);
      assert.equal(result.expenses[0].title, 'Gửi xe');
      store2.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
