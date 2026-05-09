// ============================================================
// tasks.js - Kanban Board CRUD + RBAC
// ============================================================

let allTasks = [];
let allProjects = [];
let editingTaskId = null;

window.addEventListener('load', () => {
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    if (window.currentUser || attempts > 20) {
      clearInterval(interval);
      Promise.all([loadProjects(), loadTasks()]);
      if (window.currentUser?.role === 'admin') {
        const btn = document.getElementById('add-task-btn');
        if (btn) btn.style.display = 'inline-flex';
      }
    }
  }, 200);
});

async function loadProjects() {
  // Mock projects
  allProjects = [
    { id: '1', name: 'Website Redesign' },
    { id: '2', name: 'Mobile App Development' },
    { id: '3', name: 'Database Migration' }
  ];
  // Populate project dropdown in modal
  const sel = document.getElementById('task-project');
  if (sel) {
    sel.innerHTML = '<option value="">Select project</option>' +
      allProjects.map(p => `<option value="${p.id}">${escHtml(p.name)}</option>`).join('');
  }
}

function loadTasks() {
  // Mock tasks
  allTasks = [
    { id: '1', title: 'Design homepage mockup', status: 'done', priority: 'high', projectId: '1', assignee: 'Admin User', createdAt: new Date('2024-10-01') },
    { id: '2', title: 'Create component style guide', status: 'inprogress', priority: 'medium', projectId: '1', assignee: 'Demo User', createdAt: new Date('2024-10-03') },
    { id: '3', title: 'Write API documentation', status: 'review', priority: 'medium', projectId: '1', assignee: 'Admin User', createdAt: new Date('2024-10-10') },
    { id: '4', title: 'Implement user authentication', status: 'inprogress', priority: 'high', projectId: '2', assignee: 'Demo User', createdAt: new Date('2024-10-05') },
    { id: '5', title: 'Build onboarding flow', status: 'todo', priority: 'medium', projectId: '2', assignee: 'Admin User', createdAt: new Date('2024-10-12') },
    { id: '6', title: 'Add push notification settings', status: 'todo', priority: 'low', projectId: '2', assignee: 'Demo User', createdAt: new Date('2024-10-18') },
    { id: '7', title: 'Setup CI/CD pipeline', status: 'todo', priority: 'low', projectId: '3', assignee: 'Demo User', createdAt: new Date('2024-10-15') },
    { id: '8', title: 'Optimize database queries', status: 'inprogress', priority: 'medium', projectId: '3', assignee: 'Admin User', createdAt: new Date('2024-10-20') },
    { id: '9', title: 'Run backup validation tests', status: 'review', priority: 'medium', projectId: '3', assignee: 'Demo User', createdAt: new Date('2024-10-22') }
  ];
  renderKanban(allTasks);
}

const COLUMNS = ['todo', 'inprogress', 'review', 'done'];

function renderKanban(tasks) {
  COLUMNS.forEach(col => {
    const colTasks = tasks.filter(t => t.status === col);
    const countEl = document.getElementById(`count-${col}`);
    const cardEl = document.getElementById(`col-${col}`);
    if (countEl) countEl.textContent = colTasks.length;
    if (cardEl) {
      if (colTasks.length === 0) {
        cardEl.innerHTML = `<div style="color:var(--text2);font-size:0.8rem;text-align:center;padding:16px;opacity:0.5">No tasks</div>`;
        return;
      }
      cardEl.innerHTML = colTasks.map(t => renderTaskCard(t)).join('');
    }
  });
}

function renderTaskCard(t) {
  const isAdmin = window.currentUser?.role === 'admin';
  const projName = allProjects.find(p => p.id === t.projectId)?.name || '';
  const dueStr = t.dueDate ? `<span style="font-size:0.72rem;color:var(--text2)">Due: ${t.dueDate}</span>` : '';
  return `
  <div class="task-card" id="task-${t.id}">
    <div class="task-card-title">${escHtml(t.title)}</div>
    ${t.description ? `<div class="task-card-desc">${escHtml(t.description)}</div>` : ''}
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
      <span class="badge badge-${t.priority || 'low'}">${t.priority || 'low'}</span>
      ${dueStr}
    </div>
    <div class="task-card-meta">
      <span class="task-card-project">${escHtml(projName)}</span>
      ${isAdmin ? `
      <div class="task-card-actions">
        <button class="btn-icon" onclick="editTask('${t.id}')" title="Edit">✎</button>
        <button class="btn-icon danger" onclick="deleteTask('${t.id}')" title="Delete">✕</button>
      </div>` : `
      <div class="task-card-actions">
        <select class="status-inline" onchange="quickUpdateStatus('${t.id}', this.value)">
          <option value="todo" ${t.status==='todo'?'selected':''}>To Do</option>
          <option value="inprogress" ${t.status==='inprogress'?'selected':''}>In Progress</option>
          <option value="review" ${t.status==='review'?'selected':''}>Review</option>
          <option value="done" ${t.status==='done'?'selected':''}>Done</option>
        </select>
      </div>`}
    </div>
  </div>`;
}

// Members can update their task status
async function quickUpdateStatus(taskId, newStatus) {
  try {
    const index = allTasks.findIndex(t => t.id === taskId);
    if (index !== -1) {
      allTasks[index].status = newStatus;
      renderKanban(allTasks);
    }
  } catch (e) {
    alert('Failed to update status.');
  }
}

// ---- Modal ----
function openTaskModal(id = null) {
  editingTaskId = id;
  const modal = document.getElementById('task-modal');
  const title = document.getElementById('task-modal-title');
  const errEl = document.getElementById('task-modal-error');
  errEl.classList.add('hidden');

  if (id) {
    const t = allTasks.find(x => x.id === id);
    if (t) {
      title.textContent = 'Edit Task';
      document.getElementById('task-title').value = t.title || '';
      document.getElementById('task-desc').value = t.description || '';
      document.getElementById('task-project').value = t.projectId || '';
      document.getElementById('task-status').value = t.status || 'todo';
      document.getElementById('task-priority').value = t.priority || 'medium';
      document.getElementById('task-due').value = t.dueDate || '';
    }
  } else {
    title.textContent = 'New Task';
    document.getElementById('task-title').value = '';
    document.getElementById('task-desc').value = '';
    document.getElementById('task-project').value = '';
    document.getElementById('task-status').value = 'todo';
    document.getElementById('task-priority').value = 'medium';
    document.getElementById('task-due').value = '';
  }

  modal.classList.remove('hidden');
}

function closeTaskModal() {
  document.getElementById('task-modal').classList.add('hidden');
  editingTaskId = null;
}

async function saveTask() {
  const title = document.getElementById('task-title').value.trim();
  const description = document.getElementById('task-desc').value.trim();
  const projectId = document.getElementById('task-project').value;
  const status = document.getElementById('task-status').value;
  const priority = document.getElementById('task-priority').value;
  const dueDate = document.getElementById('task-due').value;
  const errEl = document.getElementById('task-modal-error');

  errEl.classList.add('hidden');

  if (!title) {
    errEl.textContent = 'Task title is required.';
    errEl.classList.remove('hidden');
    return;
  }

  const data = {
    title, description, projectId, status, priority, dueDate,
    updatedAt: new Date()
  };

  try {
    if (editingTaskId) {
      const index = allTasks.findIndex(t => t.id === editingTaskId);
      if (index !== -1) {
        allTasks[index] = { ...allTasks[index], ...data };
      }
    } else {
      const newTask = {
        ...data,
        id: Date.now().toString(),
        createdBy: window.currentUser?.uid,
        createdAt: new Date()
      };
      allTasks.push(newTask);
    }
    renderKanban(allTasks);
    closeTaskModal();
  } catch (e) {
    errEl.textContent = 'Failed to save task. Please try again.';
    errEl.classList.remove('hidden');
  }
}

function editTask(id) {
  openTaskModal(id);
}

async function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  try {
    allTasks = allTasks.filter(t => t.id !== id);
    renderKanban(allTasks);
  } catch (e) {
    alert('Failed to delete task.');
  }
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

document.getElementById('task-modal')?.addEventListener('click', function(e) {
  if (e.target === this) closeTaskModal();
});
