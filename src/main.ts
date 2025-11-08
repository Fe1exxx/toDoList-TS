// Типы
interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

// Глобальное состояние
let todos: Todo[] = [];
let currentFilter: 'all' | 'active' | 'completed' = 'all';
let currentSearchQuery = '';

// Элементы DOM
const toDoList = document.getElementById('todo-list') as HTMLUListElement | null;
const newTodoInput = document.getElementById('new-todo') as HTMLInputElement | null;
const addBtn = document.getElementById('add-btn') as HTMLButtonElement | null;
const allBtn = document.querySelector('.allBtn') as HTMLButtonElement | null;
const activeBtn = document.querySelector('.active') as HTMLButtonElement | null;
const completedBtn = document.querySelector('.completed') as HTMLButtonElement | null;
const searchInput = document.getElementById('search') as HTMLInputElement | null;
const statsEl = document.getElementById('stats');

// ================
// 1. Хелперы
// ================

function saveToStorage(data: Todo[]): void {
  localStorage.setItem('todos', JSON.stringify(data));
}

function loadFromStorage(): Todo[] {
  const saved = localStorage.getItem('todos');
  if (saved) {
    try {
      return JSON.parse(saved) as Todo[];
    } catch (e) {
      console.warn('Failed to parse todos from localStorage');
    }
  }
  return [
    {
      id: String(Date.now()),
      text: 'Сделать самолёт',
      completed: false,
      createdAt: Date.now(),
    },
  ];
}

// ================
// 2. Создание элемента задачи
// ================

function createTodoElement(todo: Todo): HTMLLIElement {
  const li = document.createElement('li');
  li.style.display = 'flex';
  li.style.alignItems = 'center';
  li.style.padding = '10px 0';
  li.style.borderBottom = '1px solid #eee';

  // Чекбокс
  const checkBox = document.createElement('input');
  checkBox.type = 'checkbox';
  checkBox.checked = todo.completed;
  checkBox.addEventListener('change', () => {
    todos = todos.map(t =>
      t.id === todo.id ? { ...t, completed: checkBox.checked } : t
    );
    saveToStorage(todos);
    render();
  });

  // Текст задачи
  const span = document.createElement('span');
  span.textContent = todo.text;
  if (todo.completed) {
    span.style.textDecoration = 'line-through';
  }

  // Кнопка удаления
  const delBtn = document.createElement('button');
  delBtn.textContent = '🗑️';
  delBtn.style.marginLeft = '8px';
  delBtn.style.background = 'none';
  delBtn.style.border = 'none';
  delBtn.style.color = '#888';
  delBtn.style.cursor = 'pointer';
  delBtn.style.fontSize = '16px';
  delBtn.addEventListener('click', () => {
    todos = todos.filter(t => t.id !== todo.id);
    saveToStorage(todos);
    render();
  });

  // Сборка
  li.appendChild(checkBox);
  li.appendChild(document.createTextNode(' '));
  li.appendChild(span);
  li.appendChild(delBtn);

  return li;
}

// ================
// 3. Отрисовка (единая точка входа)
// ================

function render(): void {
  if (!toDoList) return;

  // Фильтрация по статусу
  let filtered = todos;
  if (currentFilter === 'active') {
    filtered = todos.filter(t => !t.completed);
  } else if (currentFilter === 'completed') {
    filtered = todos.filter(t => t.completed);
  }

  // Поиск
  if (currentSearchQuery.trim()) {
    const q = currentSearchQuery.toLowerCase();
    filtered = filtered.filter(t => t.text.toLowerCase().includes(q));
  }

  // Обновляем DOM
  toDoList.innerHTML = '';
  filtered.forEach(todo => {
    toDoList.appendChild(createTodoElement(todo));
  });

  // Обновляем счётчик
  if (statsEl) {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    statsEl.textContent = `${completed} из ${total} задач выполнено`;
  }
}

// ================
// 4. Обработчики действий
// ================

function addTodo(): void {
  const text = newTodoInput?.value.trim();
  if (!text) {
    alert('Введите задачу');
    return;
  }

  const newTodo: Todo = {
    id: String(Date.now()),
    text,
    completed: false,
    createdAt: Date.now(),
  };

  todos = [...todos, newTodo];
  saveToStorage(todos);

  if (newTodoInput) newTodoInput.value = '';
  render();
}

function setFilter(filter: 'all' | 'active' | 'completed'): void {
  currentFilter = filter;
  render();
}

function setSearch(query: string): void {
  currentSearchQuery = query;
  render();
}

// ================
// 5. Инициализация
// ================

document.addEventListener('DOMContentLoaded', () => {
  // Загружаем данные
  todos = loadFromStorage();

  // Рендерим первый раз
  render();

  // Обработчики
  newTodoInput?.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement) {
    }
  });

  addBtn?.addEventListener('click', addTodo);

  newTodoInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTodo();
  });

  allBtn?.addEventListener('click', () => setFilter('all'));
  activeBtn?.addEventListener('click', () => setFilter('active'));
  completedBtn?.addEventListener('click', () => setFilter('completed'));

  searchInput?.addEventListener('input', (e) => {
    if (e.target instanceof HTMLInputElement) {
      setSearch(e.target.value);
    }
  });
});