import './index.css';

// Declare global lucide for TypeScript
declare const lucide: any;

interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: 'school' | 'house' | 'activities';
  createdAt: number;
  completedAt?: number;
}

let tasks: Task[] = JSON.parse(localStorage.getItem('tm-tasks') || '[]');
let currentTheme: 'light' | 'dark' = (localStorage.getItem('tm-theme') as 'light' | 'dark') || 'light';

// DOM Elements
const taskInput = document.getElementById('task-input') as HTMLInputElement;
const categoryInput = document.getElementById('category-input') as HTMLSelectElement;
const addTaskBtn = document.getElementById('add-task-btn');
const schoolList = document.getElementById('school-list');
const houseList = document.getElementById('house-list');
const activitiesList = document.getElementById('activities-list');
const emptyState = document.getElementById('empty-state');
const taskStats = document.getElementById('task-stats');
const randomPickerBtn = document.getElementById('random-picker-btn');
const themeToggle = document.getElementById('theme-toggle');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
  // Apply initial theme (already in head script but good to sync currentTheme)
  applyTheme(currentTheme);
  
  renderTasks();
  lucide.createIcons();
});

// Functions
function save() {
  localStorage.setItem('tm-tasks', JSON.stringify(tasks));
  localStorage.setItem('tm-theme', currentTheme);
}

function renderTasks() {
  if (!schoolList || !houseList || !activitiesList || !emptyState || !taskStats) return;

  schoolList.innerHTML = '';
  houseList.innerHTML = '';
  activitiesList.innerHTML = '';

  if (tasks.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
    
    // Sort tasks by creation time (newest first)
    const sortedTasks = [...tasks].sort((a, b) => b.createdAt - a.createdAt);

    sortedTasks.forEach(task => {
      const taskEl = createTaskElement(task);
      if (task.category === 'school') schoolList.appendChild(taskEl);
      if (task.category === 'house') houseList.appendChild(taskEl);
      if (task.category === 'activities') activitiesList.appendChild(taskEl);
    });

    const completed = tasks.filter(t => t.completed).length;
    taskStats.textContent = `${completed} of ${tasks.length} tasks complete`;
  }
  
  lucide.createIcons();
}

function createTaskElement(task: Task) {
  const div = document.createElement('div');
  div.className = `group relative flex items-center gap-3 p-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md ${task.completed ? 'opacity-60' : ''}`;
  div.id = `task-${task.id}`;

  const categoryConfig = {
    school: { icon: 'graduation-cap', color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-l-blue-500' },
    house: { icon: 'home', color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-l-emerald-500' },
    activities: { icon: 'activity', color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-l-amber-500' }
  }[task.category];

  div.classList.add('border-l-4', categoryConfig.border);

  div.innerHTML = `
    <button class="toggle-btn flex-shrink-0 transition-all active:scale-90 ${task.completed ? 'text-green-500' : 'text-neutral-300 dark:text-neutral-700 hover:text-indigo-500'}">
      <i data-lucide="${task.completed ? 'check-circle' : 'circle'}" class="w-5 h-5"></i>
    </button>
    <div class="flex-1 min-w-0">
      <div class="flex items-center gap-1.5 mb-0.5">
        <span class="p-1 rounded-md ${categoryConfig.bg} ${categoryConfig.color}">
          <i data-lucide="${categoryConfig.icon}" class="w-3 h-3"></i>
        </span>
        <span class="text-[10px] uppercase font-bold tracking-wider ${categoryConfig.color}">${task.category}</span>
      </div>
      <p class="text-sm font-medium break-words leading-tight ${task.completed ? 'line-through text-neutral-400' : 'text-neutral-700 dark:text-neutral-200'}">
        ${escapeHtml(task.text)}
      </p>
      ${task.completed && task.completedAt ? `
        <p class="text-[10px] font-bold text-neutral-400 mt-1 flex items-center gap-1">
          <i data-lucide="clock" class="w-2.5 h-2.5"></i>
          Completed at ${new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      ` : ''}
    </div>
    <button class="delete-btn opacity-0 group-hover:opacity-100 p-2 text-neutral-400 hover:text-red-500 transition-all rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30">
      <i data-lucide="trash-2" class="w-4 h-4"></i>
    </button>
  `;

  div.querySelector('.toggle-btn')?.addEventListener('click', () => toggleTask(task.id));
  div.querySelector('.delete-btn')?.addEventListener('click', () => deleteTask(task.id));

  return div;
}

function addTask() {
  const text = taskInput.value.trim();
  const category = categoryInput.value as 'school' | 'house' | 'activities';
  if (text) {
    const newTask: Task = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      completed: false,
      category,
      createdAt: Date.now()
    };
    tasks = [newTask, ...tasks];
    taskInput.value = '';
    save();
    renderTasks();
  }
}

function toggleTask(id: string) {
  tasks = tasks.map(t => {
    if (t.id === id) {
      const becomingCompleted = !t.completed;
      if (becomingCompleted) {
        return { ...t, completed: true, completedAt: Date.now() };
      } else {
        return { ...t, completed: false, completedAt: undefined };
      }
    }
    return t;
  });
  save();
  renderTasks();
}

function deleteTask(id: string) {
  tasks = tasks.filter(t => t.id !== id);
  save();
  renderTasks();
}

function pickRandomTask() {
  const incomplete = tasks.filter(t => !t.completed);
  if (incomplete.length === 0) return;

  const random = incomplete[Math.floor(Math.random() * incomplete.length)];
  const el = document.getElementById(`task-${random.id}`);
  
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('ring-4', 'ring-indigo-500/50', 'scale-105', 'z-10');
    setTimeout(() => {
      el.classList.remove('ring-4', 'ring-indigo-500/50', 'scale-105', 'z-10');
    }, 2000);
  }
}

function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  applyTheme(currentTheme);
  save();
}

function applyTheme(theme: 'light' | 'dark') {
  const html = document.documentElement;
  if (theme === 'dark') {
    html.classList.add('dark');
  } else {
    html.classList.remove('dark');
  }
}

function escapeHtml(unsafe: string) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Event Listeners
addTaskBtn?.addEventListener('click', addTask);
taskInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});
randomPickerBtn?.addEventListener('click', pickRandomTask);
themeToggle?.addEventListener('click', toggleTheme);
