const STORAGE_KEY = 'readingList';
const FILTER_KEY = 'readingFilter';
const DRAFT_KEY = 'readingDraft';

const addForm = document.getElementById('addForm');
const titleInput = document.getElementById('titleInput');
const listEl = document.getElementById('list');
const filterBtns = document.querySelectorAll('.filter-btn');
const noFilterMsg = document.getElementById('noFilterMessage');
const messageEl = document.getElementById('message');

let records = [];
let currentFilter = 'all';
let loading = false;

function setMessage(text, type = 'info') {
  messageEl.textContent = text;
  messageEl.className = 'message ' + type;
  setTimeout(() => {
    messageEl.textContent = '';
    messageEl.className = 'message';
  }, 4000);
}

function validateRecords(data) {
  if (!Array.isArray(data)) return false;
  return data.every(item =>
    item && typeof item.id === 'number' && typeof item.title === 'string' && typeof item.status === 'string'
  );
}

function loadRecords() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!validateRecords(parsed)) {
      setMessage('Список повреждён, открыт пустой список', 'warning');
      return [];
    }
    return parsed;
  } catch (err) {
    setMessage('Ошибка чтения списка: ' + err.message, 'warning');
    return [];
  }
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    setMessage('Ошибка сохранения списка: ' + err.message, 'warning');
  }
}

function loadFilter() {
  try {
    const f = localStorage.getItem(FILTER_KEY);
    if (f === 'all' || f === 'to-read' || f === 'read') return f;
  } catch (err) {
    setMessage('Ошибка чтения фильтра: ' + err.message, 'warning');
  }
  return 'all';
}

function saveFilter() {
  try {
    localStorage.setItem(FILTER_KEY, currentFilter);
  } catch (err) {
    setMessage('Ошибка сохранения фильтра: ' + err.message, 'warning');
  }
}

function loadDraft() {
  try {
    const d = sessionStorage.getItem(DRAFT_KEY);
    if (d) titleInput.value = d;
  } catch (err) {
    setMessage('Ошибка чтения черновика: ' + err.message, 'warning');
  }
}

function saveDraft() {
  try {
    sessionStorage.setItem(DRAFT_KEY, titleInput.value);
  } catch (err) {
    setMessage('Ошибка сохранения черновика: ' + err.message, 'warning');
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch (err) {
    setMessage('Ошибка очистки черновика: ' + err.message, 'warning');
  }
}

function getFiltered() {
  if (currentFilter === 'all') return records;
  return records.filter(r => r.status === currentFilter);
}

function render() {
  const filtered = getFiltered();
  listEl.innerHTML = '';
  noFilterMsg.style.display = filtered.length === 0 ? 'block' : 'none';

  filtered.forEach(item => {
    const li = document.createElement('li');
    li.className = 'list-item' + (item.status === 'read' ? ' read' : '');

    const info = document.createElement('div');
    info.className = 'item-info';

    const title = document.createElement('div');
    title.className = 'item-title';
    title.textContent = item.title;

    const status = document.createElement('div');
    status.className = 'item-status';
    status.textContent = item.status === 'read' ? 'Прочитано' : 'К прочтению';

    info.appendChild(title);
    info.appendChild(status);

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const statusBtn = document.createElement('button');
    statusBtn.className = 'btn-status';
    statusBtn.textContent = item.status === 'read' ? 'К прочтению' : 'Прочитано';
    statusBtn.addEventListener('click', () => toggleStatus(item.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = 'Удалить';
    deleteBtn.addEventListener('click', () => deleteRecord(item.id));

    actions.appendChild(statusBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

function filterActiveUI() {
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === currentFilter);
  });
}

function addRecord(title) {
  const id = Date.now();
  records.push({ id, title, status: 'to-read' });
  saveRecords();
  render();
}

function toggleStatus(id) {
  const rec = records.find(r => r.id === id);
  if (!rec) return;
  rec.status = rec.status === 'read' ? 'to-read' : 'read';
  saveRecords();
  render();
}

function deleteRecord(id) {
  records = records.filter(r => r.id !== id);
  saveRecords();
  render();
}

titleInput.addEventListener('input', saveDraft);

addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    setMessage('Введите название записи', 'error');
    return;
  }
  addRecord(title);
  titleInput.value = '';
  clearDraft();
  setMessage('Запись добавлена', 'success');
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    saveFilter();
    filterActiveUI();
    render();
  });
});

function init() {
  records = loadRecords();
  currentFilter = loadFilter();
  filterActiveUI();
  loadDraft();
  render();
}

init();