// ============================================================
// projects.js - Full CRUD for Projects + RBAC
// ============================================================

let allProjects = [];
let editingProjectId = null;

window.addEventListener('load', () => {
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    if (window.currentUser || attempts > 20) {
      clearInterval(interval);
      loadProjects();
      if (window.currentUser?.role === 'admin') {
        const btn = document.getElementById('add-project-btn');
        if (btn) btn.style.display = 'inline-flex';
      }
    }
  }, 200);
});

function loadProjects() {
  // Mock data
  allProjects = [
    { id: '1', name: 'Website Redesign', description: 'Redesign the company website with modern UI', status: 'active', deadline: '2024-12-01', createdAt: new Date('2024-10-01') },
    { id: '2', name: 'Mobile App Development', description: 'Develop a mobile app for iOS and Android', status: 'active', deadline: '2025-01-15', createdAt: new Date('2024-09-15') },
    { id: '3', name: 'Database Migration', description: 'Migrate legacy database to new cloud infrastructure', status: 'completed', deadline: '2024-11-20', createdAt: new Date('2024-08-01') }
  ];
  renderProjects(allProjects);
}

function renderProjects(projects) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (projects.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <div class="empty-icon">◰</div>
        <p>No projects found. ${window.currentUser?.role === 'admin' ? 'Create your first project!' : 'Ask an admin to create projects.'}</p>
      </div>`;
    return;
  }

  const isAdmin = window.currentUser?.role === 'admin';
  grid.innerHTML = projects.map(p => {
    const deadlineStr = p.deadline ? formatDeadline(p.deadline) : '';
    const isOverdue = p.deadline && new Date(p.deadline) < new Date() && p.status !== 'completed';
    return `
    <div class="project-card" id="pcard-${p.id}">
      <div class="project-card-header">
        <div class="project-card-title">${escHtml(p.name)}</div>
        ${isAdmin ? `
        <div class="project-card-actions">
          <button class="btn-icon" onclick="editProject('${p.id}')" title="Edit">✎</button>
          <button class="btn-icon danger" onclick="deleteProject('${p.id}')" title="Delete">✕</button>
        </div>` : ''}
      </div>
      <div class="project-card-desc">${escHtml(p.description || 'No description provided.')}</div>
      <div class="project-card-meta">
        <span class="badge badge-${p.status || 'active'}">${p.status || 'active'}</span>
        <span>
          <span class="priority-dot dot-${p.priority || 'low'}"></span>
          <span style="font-size:0.78rem;color:var(--text2)">${p.priority || 'low'}</span>
        </span>
        ${deadlineStr ? `<span class="deadline ${isOverdue ? 'overdue' : ''}">${isOverdue ? '⚠ ' : ''}${deadlineStr}</span>` : ''}
      </div>
    </div>`;
  }).join('');
}

function filterProjects() {
  const query = document.getElementById('search-projects').value.toLowerCase();
  const status = document.getElementById('filter-status').value;
  const filtered = allProjects.filter(p => {
    const matchName = p.name?.toLowerCase().includes(query) || p.description?.toLowerCase().includes(query);
    const matchStatus = !status || p.status === status;
    return matchName && matchStatus;
  });
  renderProjects(filtered);
}

// ---- Modal ----
function openProjectModal(id = null) {
  editingProjectId = id;
  const modal = document.getElementById('project-modal');
  const title = document.getElementById('modal-title');
  const errEl = document.getElementById('modal-error');
  errEl.classList.add('hidden');

  if (id) {
    const p = allProjects.find(x => x.id === id);
    if (p) {
      title.textContent = 'Edit Project';
      document.getElementById('proj-name').value = p.name || '';
      document.getElementById('proj-desc').value = p.description || '';
      document.getElementById('proj-status').value = p.status || 'active';
      document.getElementById('proj-deadline').value = p.deadline || '';
      document.getElementById('proj-priority').value = p.priority || 'low';
    }
  } else {
    title.textContent = 'New Project';
    document.getElementById('proj-name').value = '';
    document.getElementById('proj-desc').value = '';
    document.getElementById('proj-status').value = 'active';
    document.getElementById('proj-deadline').value = '';
    document.getElementById('proj-priority').value = 'medium';
  }

  modal.classList.remove('hidden');
}

function closeProjectModal() {
  document.getElementById('project-modal').classList.add('hidden');
  editingProjectId = null;
}

async function saveProject() {
  const name = document.getElementById('proj-name').value.trim();
  const description = document.getElementById('proj-desc').value.trim();
  const status = document.getElementById('proj-status').value;
  const deadline = document.getElementById('proj-deadline').value;
  const priority = document.getElementById('proj-priority').value;
  const errEl = document.getElementById('modal-error');

  errEl.classList.add('hidden');

  if (!name) {
    errEl.textContent = 'Project name is required.';
    errEl.classList.remove('hidden');
    return;
  }

  const data = {
    name, description, status, deadline, priority,
    updatedAt: new Date()
  };

  try {
    if (editingProjectId) {
      const index = allProjects.findIndex(p => p.id === editingProjectId);
      if (index !== -1) {
        allProjects[index] = { ...allProjects[index], ...data };
      }
    } else {
      const newProject = {
        ...data,
        id: Date.now().toString(),
        createdBy: window.currentUser?.uid,
        createdAt: new Date()
      };
      allProjects.push(newProject);
    }
    renderProjects(allProjects);
    closeProjectModal();
  } catch (e) {
    errEl.textContent = 'Failed to save. Please try again.';
    errEl.classList.remove('hidden');
  }
}

function editProject(id) {
  openProjectModal(id);
}

async function deleteProject(id) {
  if (!confirm('Delete this project? This cannot be undone.')) return;
  try {
    allProjects = allProjects.filter(p => p.id !== id);
    renderProjects(allProjects);
  } catch (e) {
    alert('Failed to delete project.');
  }
}

// ---- Helpers ----
function formatDeadline(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// Close modal on overlay click
document.getElementById('project-modal')?.addEventListener('click', function(e) {
  if (e.target === this) closeProjectModal();
});
