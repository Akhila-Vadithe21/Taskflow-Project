// ============================================================
// auth.js - Handles Login, Register, Logout, Session Guard
// ============================================================

// Pages that don't need login
const PUBLIC_PAGES = ['index.html', 'register.html', ''];

function getCurrentPage() {
  return window.location.pathname.split('/').pop();
}

// ---- Session Guard: redirect if not logged in ----
const DEMO_USERS = [
  { uid: 'demo-admin', name: 'Admin User', email: 'admin@demo.com', password: 'demo1234', role: 'admin' },
  { uid: 'demo-member', name: 'Demo User', email: 'user@demo.com', password: 'demo1234', role: 'member' }
];

const storedUsers = sessionStorage.getItem('taskflow-mock-users');
const mockUsers = storedUsers ? JSON.parse(storedUsers) : [...DEMO_USERS];
let mockUser = sessionStorage.getItem('taskflow-mock-user') ? JSON.parse(sessionStorage.getItem('taskflow-mock-user')) : null;

function saveMockUsers() {
  sessionStorage.setItem('taskflow-mock-users', JSON.stringify(mockUsers));
}

function saveMockUser() {
  if (mockUser) {
    sessionStorage.setItem('taskflow-mock-user', JSON.stringify(mockUser));
  } else {
    sessionStorage.removeItem('taskflow-mock-user');
  }
}

function checkAuth() {
  const page = getCurrentPage();
  const isPublic = PUBLIC_PAGES.includes(page);

  if (!mockUser && !isPublic) {
    window.location.href = 'index.html';
    return;
  }

  if (mockUser && isPublic) {
    window.location.href = 'dashboard.html';
    return;
  }

  if (mockUser) {
    window.currentUser = mockUser;
    updateSidebarUI(mockUser);
  }
}

// Call on load
checkAuth();

function updateSidebarUI(data) {
  const nameEl = document.getElementById('sidebar-name');
  const roleEl = document.getElementById('sidebar-role');
  const avatarEl = document.getElementById('user-avatar');

  if (nameEl) nameEl.textContent = data.name || 'User';
  if (roleEl) roleEl.textContent = data.role || 'member';
  if (avatarEl) avatarEl.textContent = (data.name || 'U')[0].toUpperCase();

  // Show admin-only buttons
  if (data.role === 'admin') {
    document.querySelectorAll('[id="add-project-btn"], [id="admin-actions"]').forEach(el => {
      if (el) el.style.display = 'flex';
    });
    const addTaskBtn = document.getElementById('add-task-btn');
    if (addTaskBtn) addTaskBtn.style.display = 'flex';
  }
}

// ---- LOGIN ----
async function loginUser() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errorEl = document.getElementById('auth-error');
  const btn = document.getElementById('login-btn');

  clearError(errorEl);

  if (!email || !password) {
    showError(errorEl, 'Please fill in all fields.');
    return;
  }

  // Loading state
  btn.querySelector('span').textContent = 'Signing in...';
  btn.querySelector('.btn-loader').classList.remove('hidden');
  btn.disabled = true;

  // Mock login
  setTimeout(() => {
    const user = mockUsers.find(u => u.email === email && u.password === password);
    if (user) {
      mockUser = { uid: user.uid, name: user.name, email: user.email, role: user.role };
      saveMockUser();
      window.location.href = 'dashboard.html';
    } else {
      showError(errorEl, 'Invalid email or password.');
      btn.querySelector('span').textContent = 'Sign In';
      btn.querySelector('.btn-loader').classList.add('hidden');
      btn.disabled = false;
    }
  }, 1000); // Simulate delay
}

// ---- REGISTER ----
async function registerUser() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const role = document.getElementById('reg-role').value;
  const errorEl = document.getElementById('auth-error');
  const successEl = document.getElementById('auth-success');

  clearError(errorEl);
  clearError(successEl);

  if (!name || !email || !password) {
    showError(errorEl, 'Please fill in all fields.');
    return;
  }
  if (password.length < 6) {
    showError(errorEl, 'Password must be at least 6 characters.');
    return;
  }

  // Mock register
  setTimeout(() => {
    if (mockUsers.some(u => u.email === email)) {
      showError(errorEl, 'This email is already registered.');
      return;
    }

    const newUser = {
      uid: Date.now().toString(),
      name,
      email,
      password,
      role
    };
    mockUsers.push(newUser);
    saveMockUsers();
    mockUser = { uid: newUser.uid, name: newUser.name, email: newUser.email, role: newUser.role };
    saveMockUser();
    successEl.textContent = 'Account created! Redirecting...';
    successEl.classList.remove('hidden');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);
  }, 1000);
}

// ---- LOGOUT ----
async function logoutUser() {
  mockUser = null;
  saveMockUser();
  window.location.href = 'index.html';
}

// ---- Helpers ----
function showError(el, msg) {
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
}
function clearError(el) {
  if (!el) return;
  el.textContent = '';
  el.classList.add('hidden');
}
function getFriendlyError(code) {
  const map = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/email-already-in-use': 'Email already registered.',
    'auth/invalid-email': 'Invalid email address.',
    'auth/weak-password': 'Password too weak (min 6 chars).',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    'auth/invalid-credential': 'Invalid email or password.',
  };
  return map[code] || 'Something went wrong. Please try again.';
}
