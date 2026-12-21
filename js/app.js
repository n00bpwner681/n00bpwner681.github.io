/* ========== SOLARIX MODS — ASCII Edition ========== */

const STORAGE_KEYS = {
  users: 'solarix_users',
  session: 'solarix_session',
  mods: 'solarix_mods_v3',
  settings: 'solarix_settings_v3'
};

const CATEGORY_ICONS = {
  gameplay: '[G]',
  visual: '[V]',
  audio: '[A]',
  utility: '[U]'
};

let currentUser = null;
let mods = [];
let settings = { maintenance: false, maintenanceMsg: '', announcement: '' };
let currentFilter = 'all';
let currentSort = 'newest';
let searchQuery = '';
let selectedFile = null;
let announcementDismissed = false;

// ---------- Utils ----------
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.display = 'block';
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.style.display = 'none'; }, 3000);
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function hashPassword(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = ((h << 5) - h) + pw.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(16) + pw.length;
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

// ---------- Settings ----------
function loadSettings() {
  settings = loadJSON(STORAGE_KEYS.settings, {
    maintenance: false,
    maintenanceMsg: "We'll be back shortly.",
    announcement: ''
  });
}

function saveSettings() {
  saveJSON(STORAGE_KEYS.settings, settings);
}

// ---------- Seed ----------
function seedIfEmpty() {
  const existing = loadJSON(STORAGE_KEYS.mods, null);
  if (existing && existing.length > 0) {
    mods = existing;
    return;
  }
  mods = [
    {
      id: uid(),
      name: 'Neon Horizon Pack',
      category: 'visual',
      description: 'Neon lighting overhaul. Compatible with most modern titles.',
      tags: ['lighting', 'neon'],
      downloads: 0,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 12,
      fileName: 'neon-horizon.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Hyper Aim Assist',
      category: 'gameplay',
      description: 'Precision aiming module with adjustable strength.',
      tags: ['aim', 'fps'],
      downloads: 0,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 8,
      fileName: 'hyper-aim.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Solar Soundscape',
      category: 'audio',
      description: 'Spatial audio redesign with custom ambiances and SFX.',
      tags: ['audio', 'immersive'],
      downloads: 0,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 5,
      fileName: 'solar-soundscape.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'QuickSave Plus',
      category: 'utility',
      description: 'Unlimited quicksaves and auto-backup slots.',
      tags: ['save', 'qol'],
      downloads: 0,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 3,
      fileName: 'quicksave-plus.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Particle Storm',
      category: 'visual',
      description: 'Dramatic particle effects for explosions and weather.',
      tags: ['particles', 'vfx'],
      downloads: 0,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 1,
      fileName: 'particle-storm.zip',
      fileData: null
    }
  ];
  saveJSON(STORAGE_KEYS.mods, mods);
}

function saveMods() {
  saveJSON(STORAGE_KEYS.mods, mods);
}

// ---------- Auth ----------
function getUsers() {
  return loadJSON(STORAGE_KEYS.users, []);
}

function saveUsers(users) {
  saveJSON(STORAGE_KEYS.users, users);
}

function getSession() {
  return loadJSON(STORAGE_KEYS.session, null);
}

function setSession(user) {
  if (user) saveJSON(STORAGE_KEYS.session, { id: user.id, email: user.email });
  else localStorage.removeItem(STORAGE_KEYS.session);
}

function restoreSession() {
  const session = getSession();
  if (!session) return;
  const user = getUsers().find(u => u.id === session.id);
  if (user) currentUser = user;
  else setSession(null);
}

function register(name, email, password) {
  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('email already registered');
  }
  const isFirst = users.length === 0;
  const user = {
    id: uid(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: hashPassword(password),
    isAdmin: isFirst,
    createdAt: Date.now()
  };
  users.push(user);
  saveUsers(users);
  currentUser = user;
  setSession(user);
  return user;
}

function login(email, password) {
  const user = getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('invalid email or password');
  }
  currentUser = user;
  setSession(user);
  return user;
}

function logout() {
  currentUser = null;
  setSession(null);
  updateUI();
  applyMaintenance();
  toast('signed out');
}

// ---------- Mods ----------
function getFilteredMods() {
  let list = [...mods];
  if (currentFilter !== 'all') list = list.filter(m => m.category === currentFilter);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.tags.some(t => t.toLowerCase().includes(q)) ||
      m.author.toLowerCase().includes(q)
    );
  }
  if (currentSort === 'newest') list.sort((a, b) => b.createdAt - a.createdAt);
  else if (currentSort === 'popular') list.sort((a, b) => b.downloads - a.downloads);
  else if (currentSort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}

function renderMods() {
  const list = getFilteredMods();
  const container = document.getElementById('mods-list');
  const empty = document.getElementById('empty-state');

  if (list.length === 0) {
    container.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  container.innerHTML = list.map(m => `
    <div class="mod-row" data-id="${m.id}">
      <div class="mod-row-top">
        <span class="mod-name">${CATEGORY_ICONS[m.category] || '[?]'} ${escapeHtml(m.name)}</span>
        <span class="mod-cat">${m.category}</span>
      </div>
      <div class="mod-desc">${escapeHtml(m.description)}</div>
      <div class="mod-meta">
        <span>dl: ${m.downloads}</span>
        <span>${formatDate(m.createdAt)}</span>
        <span>${escapeHtml(m.author)}</span>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.mod-row').forEach(row => {
    row.addEventListener('click', () => openDetail(row.dataset.id));
  });
}

function openDetail(id) {
  const mod = mods.find(m => m.id === id);
  if (!mod) return;
  document.getElementById('detail-title').textContent = mod.name.toUpperCase();
  document.getElementById('detail-content').innerHTML = `
    <p style="color:var(--text-dim);margin-bottom:0.75rem;">
      ${mod.category} · by ${escapeHtml(mod.author)} · ${formatDate(mod.createdAt)} · dl: ${mod.downloads}
    </p>
    <p style="margin-bottom:1rem;">${escapeHtml(mod.description)}</p>
    <p style="color:var(--text-dim);font-size:12px;margin-bottom:1rem;">
      tags: ${mod.tags.map(t => escapeHtml(t)).join(', ') || '—'}
    </p>
    <button class="btn btn-primary" id="download-btn">[ download ]</button>
    ${currentUser && currentUser.isAdmin ? `<button class="btn" id="delete-mod-btn" style="border-color:var(--danger);color:var(--danger);">[ delete ]</button>` : ''}
  `;
  openModal('detail-modal');

  document.getElementById('download-btn').onclick = () => downloadMod(mod);
  const del = document.getElementById('delete-mod-btn');
  if (del) {
    del.onclick = () => {
      if (confirm(`delete "${mod.name}"?`)) {
        mods = mods.filter(m => m.id !== mod.id);
        saveMods();
        closeModal('detail-modal');
        renderMods();
        updateStats();
        toast('mod deleted');
      }
    };
  }
}

function downloadMod(mod) {
  mod.downloads += 1;
  saveMods();
  renderMods();
  updateStats();

  if (mod.fileData) {
    const a = document.createElement('a');
    a.href = mod.fileData;
    a.download = mod.fileName || mod.name.replace(/\s+/g, '-') + '.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    const content = `Solarix Mods\n\nMod: ${mod.name}\nCategory: ${mod.category}\nAuthor: ${mod.author}\n\nPlaceholder file.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (mod.fileName || mod.name.replace(/\s+/g, '-')) + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
  toast('download started');
}

// ---------- Upload ----------
function handleUpload(e) {
  e.preventDefault();
  if (!currentUser || !currentUser.isAdmin) {
    toast('admin only');
    return;
  }
  const name = document.getElementById('mod-name').value.trim();
  const category = document.getElementById('mod-category').value;
  const description = document.getElementById('mod-desc').value.trim();
  const tagsRaw = document.getElementById('mod-tags').value.trim();
  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
  const fileInput = document.getElementById('mod-file');

  if (!name || !description) {
    toast('name and description required');
    return;
  }
  if (!fileInput.files.length) {
    toast('select a file');
    return;
  }
  const file = fileInput.files[0];
  if (file.size > 25 * 1024 * 1024) {
    toast('file too large (max ~25mb demo)');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    mods.unshift({
      id: uid(),
      name,
      category,
      description,
      tags,
      downloads: 0,
      author: currentUser.name,
      createdAt: Date.now(),
      fileName: file.name,
      fileData: reader.result
    });
    saveMods();
    renderMods();
    updateStats();
    closeModal('upload-modal');
    document.getElementById('upload-form').reset();
    toast('mod published');
  };
  reader.onerror = () => toast('failed to read file');
  reader.readAsDataURL(file);
}

// ---------- Maintenance & Announcement ----------
function applyMaintenance() {
  const screen = document.getElementById('maintenance-screen');
  const app = document.getElementById('app');
  const isAdmin = currentUser && currentUser.isAdmin;

  if (settings.maintenance && !isAdmin) {
    screen.style.display = 'flex';
    app.style.display = 'none';
    document.getElementById('maintenance-msg').textContent =
      settings.maintenanceMsg || "We'll be back shortly.";
  } else {
    screen.style.display = 'none';
    app.style.display = 'block';
  }
}

function applyAnnouncement() {
  const banner = document.getElementById('announcement-banner');
  if (settings.announcement && !announcementDismissed) {
    banner.style.display = 'flex';
    document.getElementById('announcement-text').textContent = settings.announcement;
  } else {
    banner.style.display = 'none';
  }
}

// ---------- Admin Dashboard ----------
function openAdminDashboard() {
  if (!currentUser || !currentUser.isAdmin) return;

  document.getElementById('maint-toggle').checked = !!settings.maintenance;
  document.getElementById('maint-message').value = settings.maintenanceMsg || '';
  document.getElementById('announce-text').value = settings.announcement || '';

  // Mods list
  const list = document.getElementById('admin-mods-list');
  if (mods.length === 0) {
    list.innerHTML = '<span style="color:var(--text-dim);">no mods</span>';
  } else {
    list.innerHTML = mods.map(m => `
      <div class="admin-mod-row">
        <span>${escapeHtml(m.name)} <span style="color:var(--text-dim);">(${m.downloads} dl)</span></span>
        <button data-del="${m.id}">delete</button>
      </div>
    `).join('');
    list.querySelectorAll('button[data-del]').forEach(btn => {
      btn.onclick = () => {
        if (confirm('delete this mod?')) {
          mods = mods.filter(m => m.id !== btn.dataset.del);
          saveMods();
          renderMods();
          updateStats();
          openAdminDashboard();
          toast('mod deleted');
        }
      };
    });
  }

  // Stats
  const totalDl = mods.reduce((s, m) => s + m.downloads, 0);
  document.getElementById('admin-stats').textContent =
`mods:       ${mods.length}
downloads:  ${totalDl}
members:    ${getUsers().length}
admin:      ${currentUser.name}
maintenance:${settings.maintenance ? ' ON' : ' off'}
`;

  openModal('admin-modal');
}

// ---------- UI ----------
function updateUI() {
  const loginBtn = document.getElementById('login-btn');
  const signupBtn = document.getElementById('signup-btn');
  const userArea = document.getElementById('user-area');
  const uploadBtn = document.getElementById('upload-btn');
  const adminBtn = document.getElementById('admin-btn');

  if (currentUser) {
    loginBtn.style.display = 'none';
    signupBtn.style.display = 'none';
    userArea.style.display = 'flex';
    document.getElementById('user-label').textContent =
      currentUser.isAdmin ? `${currentUser.name} (admin)` : currentUser.name;
    uploadBtn.style.display = currentUser.isAdmin ? 'inline' : 'none';
    adminBtn.style.display = currentUser.isAdmin ? 'inline' : 'none';
  } else {
    loginBtn.style.display = 'inline';
    signupBtn.style.display = 'inline';
    userArea.style.display = 'none';
    uploadBtn.style.display = 'none';
    adminBtn.style.display = 'none';
  }
  updateStats();
}

function updateStats() {
  document.getElementById('stat-mods').textContent = mods.length;
  document.getElementById('stat-downloads').textContent = mods.reduce((s, m) => s + m.downloads, 0);
  document.getElementById('stat-users').textContent = getUsers().length;
}

function openModal(id) {
  document.getElementById(id).style.display = 'flex';
}

function closeModal(id) {
  document.getElementById(id).style.display = 'none';
}

// ---------- Events ----------
function bindEvents() {
  // Auth open
  document.getElementById('login-btn').onclick = () => {
    document.querySelector('.tab[data-tab="login"]').click();
    openModal('auth-modal');
  };
  document.getElementById('signup-btn').onclick = () => {
    document.querySelector('.tab[data-tab="signup"]').click();
    openModal('auth-modal');
  };
  document.getElementById('maint-login-btn').onclick = () => {
    document.querySelector('.tab[data-tab="login"]').click();
    openModal('auth-modal');
  };

  // Close buttons
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.onclick = () => closeModal(btn.dataset.close);
  });
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal.id);
    });
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      document.getElementById('login-form').style.display = isLogin ? 'block' : 'none';
      document.getElementById('signup-form').style.display = isLogin ? 'none' : 'block';
      document.getElementById('auth-title').textContent = isLogin ? 'SIGN IN' : 'CREATE ACCOUNT';
    };
  });

  // Login
  document.getElementById('login-form').onsubmit = (e) => {
    e.preventDefault();
    try {
      login(document.getElementById('login-email').value, document.getElementById('login-password').value);
      closeModal('auth-modal');
      updateUI();
      applyMaintenance();
      toast(`welcome, ${currentUser.name}`);
    } catch (err) {
      toast(err.message);
    }
  };

  // Signup
  document.getElementById('signup-form').onsubmit = (e) => {
    e.preventDefault();
    try {
      const user = register(
        document.getElementById('signup-name').value,
        document.getElementById('signup-email').value,
        document.getElementById('signup-password').value
      );
      closeModal('auth-modal');
      updateUI();
      applyMaintenance();
      toast(user.isAdmin ? 'account created — you are admin' : `welcome, ${user.name}`);
    } catch (err) {
      toast(err.message);
    }
  };

  document.getElementById('logout-btn').onclick = logout;
  document.getElementById('upload-btn').onclick = () => openModal('upload-modal');
  document.getElementById('upload-form').onsubmit = handleUpload;
  document.getElementById('admin-btn').onclick = openAdminDashboard;

  // Maintenance save
  document.getElementById('save-maint').onclick = () => {
    settings.maintenance = document.getElementById('maint-toggle').checked;
    settings.maintenanceMsg = document.getElementById('maint-message').value.trim();
    saveSettings();
    applyMaintenance();
    toast(settings.maintenance ? 'maintenance ON' : 'maintenance OFF');
  };

  // Announcement
  document.getElementById('save-announce').onclick = () => {
    settings.announcement = document.getElementById('announce-text').value.trim();
    announcementDismissed = false;
    saveSettings();
    applyAnnouncement();
    toast(settings.announcement ? 'announcement posted' : 'announcement cleared');
  };
  document.getElementById('clear-announce').onclick = () => {
    document.getElementById('announce-text').value = '';
    settings.announcement = '';
    saveSettings();
    applyAnnouncement();
    toast('announcement cleared');
  };
  document.getElementById('announcement-close').onclick = () => {
    announcementDismissed = true;
    applyAnnouncement();
  };

  // Search / filter / sort
  document.getElementById('search-input').oninput = (e) => {
    searchQuery = e.target.value.trim();
    renderMods();
  };
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter;
      renderMods();
    };
  });
  document.getElementById('sort-select').onchange = (e) => {
    currentSort = e.target.value;
    renderMods();
  };

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ['auth-modal', 'upload-modal', 'detail-modal', 'admin-modal'].forEach(closeModal);
    }
  });
}

// ---------- Init ----------
function init() {
  loadSettings();
  seedIfEmpty();
  restoreSession();
  bindEvents();
  updateUI();
  renderMods();
  applyMaintenance();
  applyAnnouncement();
}

document.addEventListener('DOMContentLoaded', init);
