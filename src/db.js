const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const CATEGORIES = ['Ăn uống', 'Di chuyển', 'Học tập', 'Khác'];

const SEED_EXPENSES = [
  {
    title: 'Cơm trưa văn phòng',
    amount: 45000,
    category: 'Ăn uống',
    created_at: '2026-12-15T12:15:00.000Z',
  },
  {
    title: 'Đổ xăng xe máy',
    amount: 70000,
    category: 'Di chuyển',
    created_at: '2026-12-15T17:30:00.000Z',
  },
  {
    title: 'Mua sách lập trình',
    amount: 120000,
    category: 'Học tập',
    created_at: '2026-12-16T08:00:00.000Z',
  },
  {
    title: 'Cà phê sáng',
    amount: 35000,
    category: 'Ăn uống',
    created_at: '2026-12-16T09:10:00.000Z',
  },
];

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

function validateExpenseInput(input) {
  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (!title) {
    throw new ValidationError('Tên khoản chi không được để trống.');
  }
  if (title.length > 120) {
    throw new ValidationError('Tên khoản chi tối đa 120 ký tự.');
  }

  const rawAmount = Number(input?.amount);
  if (!Number.isFinite(rawAmount) || !Number.isInteger(rawAmount) || rawAmount <= 0) {
    throw new ValidationError('Số tiền phải là số nguyên dương lớn hơn 0.');
  }

  const category = typeof input?.category === 'string' ? input.category.trim() : '';
  if (!CATEGORIES.includes(category)) {
    throw new ValidationError(`Danh mục phải thuộc: ${CATEGORIES.join(', ')}.`);
  }

  return { title, amount: rawAmount, category };
}

function createExpenseStore(dbPath = path.join(process.cwd(), 'data', 'app.sqlite')) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount > 0),
      category TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM expenses').get();
  if (Number(countRow.count) === 0) {
    const insertSeed = db.prepare(
      'INSERT INTO expenses (title, amount, category, created_at) VALUES (?, ?, ?, ?)'
    );
    for (const item of SEED_EXPENSES) {
      insertSeed.run(item.title, item.amount, item.category, item.created_at);
    }
  }

  function listExpenses(category) {
    const normalizedCategory = typeof category === 'string' ? category.trim() : '';
    let rows;
    if (normalizedCategory && normalizedCategory !== 'Tất cả') {
      rows = db
        .prepare(
          'SELECT id, title, amount, category, created_at FROM expenses WHERE category = ? ORDER BY id DESC'
        )
        .all(normalizedCategory);
    } else {
      rows = db
        .prepare('SELECT id, title, amount, category, created_at FROM expenses ORDER BY id DESC')
        .all();
    }

    const expenses = rows.map((row) => ({
      id: Number(row.id),
      title: row.title,
      amount: Number(row.amount),
      category: row.category,
      created_at: row.created_at,
    }));

    const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);
    return {
      expenses,
      totalAmount,
      count: expenses.length,
      categories: [...CATEGORIES],
    };
  }

  function createExpense(input) {
    const { title, amount, category } = validateExpenseInput(input);
    const createdAt = new Date().toISOString();
    const info = db
      .prepare('INSERT INTO expenses (title, amount, category, created_at) VALUES (?, ?, ?, ?)')
      .run(title, amount, category, createdAt);

    return {
      id: Number(info.lastInsertRowid),
      title,
      amount,
      category,
      created_at: createdAt,
    };
  }

  function deleteExpense(id) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return false;
    }
    const info = db.prepare('DELETE FROM expenses WHERE id = ?').run(numericId);
    return Number(info.changes) > 0;
  }

  function close() {
    db.close();
  }

  return {
    listExpenses,
    createExpense,
    deleteExpense,
    close,
  };
}

module.exports = {
  CATEGORIES,
  ValidationError,
  createExpenseStore,
};
