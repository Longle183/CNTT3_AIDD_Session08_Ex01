const currencyFormatter = new Intl.NumberFormat('vi-VN');

const elements = {
  form: document.getElementById('expense-form'),
  titleInput: document.getElementById('title-input'),
  amountInput: document.getElementById('amount-input'),
  categoryInput: document.getElementById('category-input'),
  submitBtn: document.getElementById('submit-btn'),
  formError: document.getElementById('form-error'),
  categoryFilter: document.getElementById('category-filter'),
  summaryScope: document.getElementById('summary-scope'),
  totalAmount: document.getElementById('total-amount'),
  expenseCount: document.getElementById('expense-count'),
  listStatus: document.getElementById('list-status'),
  expenseList: document.getElementById('expense-list'),
};

function formatCurrency(amount) {
  return `${currencyFormatter.format(amount)} ₫`;
}

function formatDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function showError(message) {
  elements.formError.textContent = message;
  elements.formError.hidden = false;
}

function clearError() {
  elements.formError.textContent = '';
  elements.formError.hidden = true;
}

function renderExpenses(data, activeCategory) {
  elements.summaryScope.textContent =
    activeCategory && activeCategory !== 'Tất cả'
      ? `Tổng chi tiêu (${activeCategory})`
      : 'Tổng chi tiêu (Tất cả)';
  elements.totalAmount.textContent = formatCurrency(data.totalAmount);
  elements.expenseCount.textContent = String(data.count);

  elements.expenseList.innerHTML = '';

  if (!data.expenses.length) {
    elements.listStatus.textContent = 'Chưa có khoản chi nào trong mục này.';
    elements.listStatus.hidden = false;
    return;
  }

  elements.listStatus.hidden = true;

  for (const item of data.expenses) {
    const li = document.createElement('li');
    li.className = 'expense-item';

    const info = document.createElement('div');
    info.className = 'expense-info';

    const titleEl = document.createElement('div');
    titleEl.className = 'expense-title';
    titleEl.textContent = item.title;

    const meta = document.createElement('div');
    meta.className = 'expense-meta';

    const badge = document.createElement('span');
    badge.className = 'category-badge';
    badge.textContent = item.category;

    const timeEl = document.createElement('span');
    timeEl.textContent = formatDate(item.created_at);

    meta.append(badge, timeEl);
    info.append(titleEl, meta);

    const actions = document.createElement('div');
    actions.className = 'expense-actions';

    const amountEl = document.createElement('span');
    amountEl.className = 'expense-amount';
    amountEl.textContent = formatCurrency(item.amount);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Xóa';
    deleteBtn.addEventListener('click', () => handleDelete(item.id, deleteBtn));

    actions.append(amountEl, deleteBtn);
    li.append(info, actions);
    elements.expenseList.append(li);
  }
}

async function loadExpenses() {
  const category = elements.categoryFilter.value;
  const query =
    category && category !== 'Tất cả' ? `?category=${encodeURIComponent(category)}` : '';

  elements.listStatus.textContent = 'Đang tải danh sách...';
  elements.listStatus.hidden = false;

  try {
    const res = await fetch(`/api/expenses${query}`);
    if (!res.ok) {
      throw new Error('Không thể tải danh sách khoản chi.');
    }
    const data = await res.json();
    renderExpenses(data, category);
  } catch (error) {
    elements.listStatus.textContent = error.message || 'Lỗi kết nối máy chủ.';
    elements.listStatus.hidden = false;
  }
}

async function handleDelete(id, button) {
  button.disabled = true;
  try {
    const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Không thể xóa khoản chi.');
    }
    await loadExpenses();
  } catch (error) {
    showError(error.message || 'Không thể xóa khoản chi.');
    button.disabled = false;
  }
}

elements.form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearError();

  const title = elements.titleInput.value.trim();
  const amount = Number(elements.amountInput.value);
  const category = elements.categoryInput.value;

  if (!title) {
    showError('Vui lòng nhập tên khoản chi.');
    elements.titleInput.focus();
    return;
  }
  if (!Number.isInteger(amount) || amount <= 0) {
    showError('Số tiền phải là số nguyên dương lớn hơn 0.');
    elements.amountInput.focus();
    return;
  }

  elements.submitBtn.disabled = true;
  try {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, amount, category }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.error || 'Không thể thêm khoản chi.');
    }
    elements.titleInput.value = '';
    elements.amountInput.value = '';
    await loadExpenses();
  } catch (error) {
    showError(error.message || 'Lỗi khi lưu khoản chi.');
  } finally {
    elements.submitBtn.disabled = false;
  }
});

elements.categoryFilter.addEventListener('change', () => {
  loadExpenses();
});

loadExpenses();
