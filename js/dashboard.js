// ============================================================
// dashboard.js - Stats, Pie Chart, Recent Tasks & Projects
// ============================================================

window.addEventListener('load', () => {
  // Wait for auth to set currentUser
  let attempts = 0;
  const interval = setInterval(() => {
    attempts++;
    if (window.currentUser || attempts > 20) {
      clearInterval(interval);
      loadDashboard();
    }
  }, 200);
});

async function loadDashboard() {
  try {
    setGreeting();
    // Mock data instead of Firestore
    const mockProjects = [
      { id: '1', name: 'Website Redesign', status: 'active', deadline: '2024-12-01' },
      { id: '2', name: 'Mobile App Development', status: 'active', deadline: '2025-01-15' },
      { id: '3', name: 'Database Migration', status: 'completed', deadline: '2024-11-20' }
    ];
    const mockTasks = [
      { id: '1', title: 'Design homepage mockup', status: 'done', priority: 'high' },
      { id: '2', title: 'Create component style guide', status: 'inprogress', priority: 'medium' },
      { id: '3', title: 'Write API documentation', status: 'review', priority: 'medium' },
      { id: '4', title: 'Implement user authentication', status: 'inprogress', priority: 'high' },
      { id: '5', title: 'Build onboarding flow', status: 'todo', priority: 'medium' },
      { id: '6', title: 'Add push notification settings', status: 'todo', priority: 'low' },
      { id: '7', title: 'Setup CI/CD pipeline', status: 'todo', priority: 'low' },
      { id: '8', title: 'Optimize database queries', status: 'inprogress', priority: 'medium' },
      { id: '9', title: 'Run backup validation tests', status: 'review', priority: 'medium' }
    ];

    const projectDocs = mockProjects;
    const taskDocs = mockTasks;

    // Stats
    const inProgress = taskDocs.filter(t => t.status === 'inprogress').length;
    const done = taskDocs.filter(t => t.status === 'done').length;
    const todo = taskDocs.filter(t => t.status === 'todo').length;
    const review = taskDocs.filter(t => t.status === 'review').length;

    animateCount('stat-projects', projectDocs.length);
    animateCount('stat-tasks', taskDocs.length);
    animateCount('stat-inprogress', inProgress);
    animateCount('stat-done', done);

    // Pie Chart
    drawPieChart([todo, inProgress, review, done]);

    // Recent Tasks (last 5)
    const recentTasks = taskDocs.slice(-5).reverse();
    renderRecentTasks(recentTasks);

    // Recent Projects (last 6)
    const recentProjects = projectDocs.slice(-6).reverse();
    renderRecentProjects(recentProjects);

  } catch (e) {
    console.error('Dashboard error:', e);
  }
}

function setGreeting() {
  const h = new Date().getHours();
  const g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  const name = window.currentUser?.name || '';
  const el = document.getElementById('greeting');
  if (el) el.textContent = `${g}${name ? ', ' + name : ''}! Here's your workspace overview.`;
}

function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step = Math.ceil(target / 20);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 40);
}

function drawPieChart(counts) {
  const canvas = document.getElementById('statusChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const total = counts.reduce((a, b) => a + b, 0);
  const colors = ['#8888aa', '#60a5fa', '#fbbf24', '#34d399'];
  const labels = ['To Do', 'In Progress', 'In Review', 'Done'];

  if (total === 0) {
    ctx.fillStyle = '#1a1a26';
    ctx.beginPath();
    ctx.arc(130, 130, 100, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8888aa';
    ctx.font = '14px DM Sans';
    ctx.textAlign = 'center';
    ctx.fillText('No tasks yet', 130, 135);
    return;
  }

  let startAngle = -Math.PI / 2;
  counts.forEach((count, i) => {
    if (count === 0) return;
    const slice = (count / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(130, 130);
    ctx.arc(130, 130, 110, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = colors[i];
    ctx.fill();
    startAngle += slice;
  });

  // Center hole
  ctx.beginPath();
  ctx.arc(130, 130, 65, 0, Math.PI * 2);
  ctx.fillStyle = '#12121a';
  ctx.fill();

  // Center text
  ctx.fillStyle = '#e8e8f0';
  ctx.font = 'bold 28px Syne';
  ctx.textAlign = 'center';
  ctx.fillText(total, 130, 125);
  ctx.font = '12px DM Sans';
  ctx.fillStyle = '#8888aa';
  ctx.fillText('Total Tasks', 130, 145);

  // Legend
  const legendEl = document.getElementById('chart-legend');
  if (legendEl) {
    legendEl.innerHTML = labels.map((label, i) => `
      <div class="legend-item">
        <div class="legend-dot" style="background:${colors[i]}"></div>
        <span style="color:var(--text2)">${label}</span>
        <span style="margin-left:auto;font-weight:600;color:var(--text)">${counts[i]}</span>
      </div>
    `).join('');
  }
}

function renderRecentTasks(tasks) {
  const el = document.getElementById('recent-tasks');
  if (!el) return;
  if (tasks.length === 0) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">◻</div><p>No tasks yet</p></div>';
    return;
  }
  el.innerHTML = tasks.map(t => `
    <div class="task-mini-item">
      <span class="badge badge-${t.status}">${statusLabel(t.status)}</span>
      <span class="task-mini-title">${escHtml(t.title)}</span>
      <span class="badge badge-${t.priority}">${t.priority || 'low'}</span>
    </div>
  `).join('');
}

function renderRecentProjects(projects) {
  const el = document.getElementById('recent-projects');
  if (!el) return;
  if (projects.length === 0) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">◰</div><p>No projects yet</p></div>';
    return;
  }
  el.innerHTML = projects.map(p => `
    <div class="proj-mini-card">
      <div class="proj-mini-name">${escHtml(p.name)}</div>
      <div class="proj-mini-meta">
        <span class="badge badge-${p.status}">${p.status || 'active'}</span>
        ${p.deadline ? `<span style="margin-left:8px;font-size:0.75rem;color:var(--text2)">Due: ${p.deadline}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function statusLabel(s) {
  return { todo: 'To Do', inprogress: 'In Progress', review: 'Review', done: 'Done' }[s] || s;
}

function escHtml(str) {
  return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
