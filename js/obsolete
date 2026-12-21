/* ========== SOLARIX MODS — App Logic ========== */

const STORAGE_KEYS = {
  users: 'solarix_users',
  session: 'solarix_session',
  mods: 'solarix_mods'
};

const CATEGORY_ICONS = {
  gameplay: '🎮',
  visual: '✨',
  audio: '🎧',
  utility: '🛠️'
};

// ---------- State ----------
let currentUser = null;
let mods = [];
let currentFilter = 'all';
let currentSort = 'newest';
let searchQuery = '';
let selectedFile = null;

// ---------- Utils ----------
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

function toast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(40px)';
    el.style.transition = 'all 0.3s ease';
    setTimeout(() => el.remove(), 300);
  }, 3200);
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
  // Simple non-crypto hash for demo (NOT for production)
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = ((h << 5) - h) + pw.charCodeAt(i);
    h |= 0;
  }
  return 'h' + Math.abs(h).toString(16) + pw.length;
}

function formatDate(ts) {
  return new Date(ts).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function formatNumber(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

// ---------- Seed data ----------
function seedIfEmpty() {
  let existing = loadJSON(STORAGE_KEYS.mods, null);
  if (existing && existing.length > 0) {
    mods = existing;
    return;
  }

  mods = [
    {
      id: uid(),
      name: 'Neon Horizon Pack',
      category: 'visual',
      description: 'Ultra-vibrant neon lighting overhaul that turns every night into a cyberpunk dream. Compatible with most modern titles.',
      tags: ['lighting', 'neon', 'atmosphere'],
      downloads: 1284,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 12,
      fileName: 'neon-horizon.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Hyper Aim Assist',
      category: 'gameplay',
      description: 'Precision aiming module with adjustable strength. Feels natural, never cheesy. Ideal for controller players.',
      tags: ['aim', 'controller', 'fps'],
      downloads: 3421,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 8,
      fileName: 'hyper-aim.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Solar Soundscape',
      category: 'audio',
      description: 'Immersive spatial audio redesign with custom ambiances, weapon SFX and music cues. Headphones recommended.',
      tags: ['audio', 'immersive', 'sfx'],
      downloads: 876,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 5,
      fileName: 'solar-soundscape.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'QuickSave Plus',
      category: 'utility',
      description: 'Unlimited quicksaves, auto-backup slots and one-click restore. Never lose progress again.',
      tags: ['save', 'utility', 'qol'],
      downloads: 2103,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 3,
      fileName: 'quicksave-plus.zip',
      fileData: null
    },
    {
      id: uid(),
      name: 'Particle Storm',
      category: 'visual',
      description: 'Dramatic particle effects for explosions, weather and magic. Fully configurable intensity.',
      tags: ['particles', 'vfx', 'weather'],
      downloads: 1540,
      author: 'Solarix',
      createdAt: Date.now() - 86400000 * 1,
      fileName: 'particle-storm.zip',
      fileData: null
    }
  ];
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
  if (user) {
    saveJSON(STORAGE_KEYS.session, { id: user.id, email: user.email });
  } else {
    localStorage.removeItem(STORAGE_KEYS.session);
  }
}

function restoreSession() {
  const session = getSession();
  if (!session) return;
  const users = getUsers();
  const user = users.find(u => u.id === session.id);
  if (user) {
    currentUser = user;
  } else {
    setSession(null);
  }
}

function register(name, email, password) {
  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('An account with this email already exists.');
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
  const users = getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new Error('Invalid email or password.');
  }
  currentUser = user;
  setSession(user);
  return user;
}

function logout() {
  currentUser = null;
  setSession(null);
  updateUI();
  toast('Signed out successfully', 'info');
}

// ---------- Mods ----------
function saveMods() {
  saveJSON(STORAGE_KEYS.mods, mods);
}

function getFilteredMods() {
  let list = [...mods];

  if (currentFilter !== 'all') {
    list = list.filter(m => m.category === currentFilter);
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(m =>
      m.name.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.tags.some(t => t.toLowerCase().includes(q)) ||
      m.author.toLowerCase().includes(q)
    );
  }

  if (currentSort === 'newest') {
    list.sort((a, b) => b.createdAt - a.createdAt);
  } else if (currentSort === 'popular') {
    list.sort((a, b) => b.downloads - a.downloads);
  } else if (currentSort === 'name') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  }

  return list;
}

function renderMods() {
  const grid = document.getElementById('mods-grid');
  const empty = document.getElementById('empty-state');
  const list = getFilteredMods();

  if (list.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = list.map(mod => `
    <article class="mod-card" data-id="${mod.id}">
      <div class="mod-card-header">
        <span class="mod-card-icon">${CATEGORY_ICONS[mod.category] || '📦'}</span>
      </div>
      <div class="mod-card-body">
        <span class="mod-category">${mod.category}</span>
        <h3 class="mod-title">${escapeHtml(mod.name)}</h3>
        <p class="mod-desc">${escapeHtml(mod.description)}</p>
        <div class="mod-meta">
          <span class="mod-downloads">↓ ${formatNumber(mod.downloads)}</span>
          <span>${formatDate(mod.createdAt)}</span>
        </div>
        <div class="mod-tags">
          ${mod.tags.slice(0, 3).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.mod-card').forEach(card => {
    card.addEventListener('click', () => openDetail(card.dataset.id));
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function openDetail(id) {
  const mod = mods.find(m => m.id === id);
  if (!mod) return;

  const content = document.getElementById('detail-content');
  content.innerHTML = `
    <div class="detail-header">
      <div class="detail-icon">${CATEGORY_ICONS[mod.category] || '📦'}</div>
      <div class="detail-info">
        <h2>${escapeHtml(mod.name)}</h2>
        <div class="detail-meta">
          <span>${mod.category}</span>
          <span>·</span>
          <span>by ${escapeHtml(mod.author)}</span>
          <span>·</span>
          <span>${formatDate(mod.createdAt)}</span>
          <span>·</span>
          <span>↓ ${formatNumber(mod.downloads)} downloads</span>
        </div>
      </div>
    </div>
    <p class="detail-desc">${escapeHtml(mod.description)}</p>
    <div class="mod-tags" style="margin-bottom:1.5rem;">
      ${mod.tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
    </div>
    <div class="detail-actions">
      <button class="btn btn-primary" id="download-btn">
        <span>Download</span>
        <span class="btn-icon">↓</span>
      </button>
      ${currentUser && currentUser.isAdmin ? `
        <button class="btn btn-outline" id="delete-mod-btn" style="border-color:var(--danger);color:var(--danger);">Delete</button>
      ` : ''}
    </div>
  `;

  document.getElementById('detail-modal').classList.add('open');

  document.getElementById('download-btn').addEventListener('click', () => {
    downloadMod(mod);
  });

  const delBtn = document.getElementById('delete-mod-btn');
  if (delBtn) {
    delBtn.addEventListener('click', () => {
      if (confirm(`Delete "${mod.name}" permanently?`)) {
        mods = mods.filter(m => m.id !== mod.id);
        saveMods();
        closeModal('detail-modal');
        renderMods();
        updateStats();
        toast('Mod deleted', 'info');
      }
    });
  }
}

function downloadMod(mod) {
  mod.downloads += 1;
  saveMods();
  renderMods();
  updateStats();

  if (mod.fileData) {
    // Real file from upload
    const a = document.createElement('a');
    a.href = mod.fileData;
    a.download = mod.fileName || (mod.name.replace(/\s+/g, '-') + '.zip');
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(`Downloading ${mod.name}…`, 'success');
  } else {
    // Demo placeholder
    const content = `Solarix Mods Demo File\n\nMod: ${mod.name}\nCategory: ${mod.category}\nAuthor: ${mod.author}\n\nThis is a placeholder file. Real uploads will contain the actual mod archive.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (mod.fileName || mod.name.replace(/\s+/g, '-')) + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast(`Downloaded demo for ${mod.name}`, 'success');
  }
}

// ---------- Upload ----------
function handleUpload(e) {
  e.preventDefault();
  if (!currentUser || !currentUser.isAdmin) {
    toast('Only the admin can upload mods.', 'error');
    return;
  }

  const name = document.getElementById('mod-name').value.trim();
  const category = document.getElementById('mod-category').value;
  const description = document.getElementById('mod-desc').value.trim();
  const tagsRaw = document.getElementById('mod-tags').value.trim();
  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

  if (!name || !description) {
    toast('Please fill in name and description.', 'error');
    return;
  }

  if (!selectedFile) {
    toast('Please select a file to upload.', 'error');
    return;
  }

  // Read file as data URL (demo size limit ~ few MB practical)
  const reader = new FileReader();
  reader.onload = () => {
    const mod = {
      id: uid(),
      name,
      category,
      description,
      tags,
      downloads: 0,
      author: currentUser.name,
      createdAt: Date.now(),
      fileName: selectedFile.name,
      fileData: reader.result
    };
    mods.unshift(mod);
    saveMods();
    renderMods();
    updateStats();
    closeModal('upload-modal');
    resetUploadForm();
    toast(`"${name}" published successfully!`, 'success');
    launchConfetti();
  };
  reader.onerror = () => toast('Failed to read file.', 'error');
  reader.readAsDataURL(selectedFile);
}

function resetUploadForm() {
  document.getElementById('upload-form').reset();
  selectedFile = null;
  document.getElementById('file-selected').style.display = 'none';
  document.querySelector('.file-drop-content').style.display = 'block';
}

// ---------- UI Updates ----------
function updateUI() {
  const loginBtn = document.getElementById('login-btn');
  const signupBtn = document.getElementById('signup-btn');
  const userMenu = document.getElementById('user-menu');
  const uploadBtn = document.getElementById('upload-btn');
  const userName = document.getElementById('user-name');
  const userAvatar = document.getElementById('user-avatar');
  const roleBadge = document.getElementById('role-badge');

  if (currentUser) {
    loginBtn.style.display = 'none';
    signupBtn.style.display = 'none';
    userMenu.style.display = 'block';
    userName.textContent = currentUser.name;
    userAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
    roleBadge.textContent = currentUser.isAdmin ? 'Admin · Can Upload' : 'Member';
    uploadBtn.style.display = currentUser.isAdmin ? 'inline-flex' : 'none';
  } else {
    loginBtn.style.display = 'inline-flex';
    signupBtn.style.display = 'inline-flex';
    userMenu.style.display = 'none';
    uploadBtn.style.display = 'none';
  }

  updateStats();
}

function updateStats() {
  document.getElementById('stat-mods').textContent = formatNumber(mods.length);
  const totalDownloads = mods.reduce((s, m) => s + m.downloads, 0);
  document.getElementById('stat-downloads').textContent = formatNumber(totalDownloads);
  document.getElementById('stat-users').textContent = formatNumber(getUsers().length);
}

// ---------- Modals ----------
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ---------- Particles ----------
function initParticles() {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function create() {
    particles = [];
    const count = Math.min(60, Math.floor(w / 25));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.5 + 0.5,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        a: Math.random() * 0.4 + 0.1
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 229, 255, ${p.a})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  create();
  draw();
  window.addEventListener('resize', () => { resize(); create(); });
}

// ---------- Confetti ----------
function launchConfetti() {
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#00e5ff', '#a855f7', '#ff6b35', '#ffd166', '#22c55e'];
  const pieces = [];
  for (let i = 0; i < 80; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 100,
      w: Math.random() * 8 + 4,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10
    });
  }

  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 120) requestAnimationFrame(animate);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  animate();
}

// ---------- Event Bindings ----------
function bindEvents() {
  // Navbar scroll
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
  });

  // Auth buttons
  document.getElementById('login-btn').addEventListener('click', () => {
    document.querySelector('.tab[data-tab="login"]').click();
    openModal('auth-modal');
  });
  document.getElementById('signup-btn').addEventListener('click', () => {
    document.querySelector('.tab[data-tab="signup"]').click();
    openModal('auth-modal');
  });
  document.getElementById('hero-signup').addEventListener('click', () => {
    document.querySelector('.tab[data-tab="signup"]').click();
    openModal('auth-modal');
  });

  document.getElementById('modal-close').addEventListener('click', () => closeModal('auth-modal'));
  document.getElementById('auth-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal('auth-modal');
  });

  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      document.getElementById('login-form').style.display = isLogin ? 'block' : 'none';
      document.getElementById('signup-form').style.display = isLogin ? 'none' : 'block';
    });
  });

  // Login form
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      login(
        document.getElementById('login-email').value,
        document.getElementById('login-password').value
      );
      closeModal('auth-modal');
      updateUI();
      toast(`Welcome back, ${currentUser.name}!`, 'success');
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // Signup form
  document.getElementById('signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const user = register(
        document.getElementById('signup-name').value,
        document.getElementById('signup-email').value,
        document.getElementById('signup-password').value
      );
      closeModal('auth-modal');
      updateUI();
      if (user.isAdmin) {
        toast('Account created! You are the Admin — you can upload mods.', 'success');
        launchConfetti();
      } else {
        toast(`Welcome to Solarix, ${user.name}!`, 'success');
      }
    } catch (err) {
      toast(err.message, 'error');
    }
  });

  // User menu
  document.getElementById('user-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    document.getElementById('user-menu').classList.toggle('open');
  });
  document.addEventListener('click', () => {
    document.getElementById('user-menu').classList.remove('open');
  });
  document.getElementById('logout-btn').addEventListener('click', logout);

  // Upload
  document.getElementById('upload-btn').addEventListener('click', () => {
    if (currentUser && currentUser.isAdmin) {
      openModal('upload-modal');
    }
  });
  document.getElementById('upload-close').addEventListener('click', () => closeModal('upload-modal'));
  document.getElementById('upload-cancel').addEventListener('click', () => closeModal('upload-modal'));
  document.getElementById('upload-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal('upload-modal');
  });
  document.getElementById('upload-form').addEventListener('submit', handleUpload);

  // File drop
  const drop = document.getElementById('file-drop');
  const fileInput = document.getElementById('mod-file');

  drop.addEventListener('dragover', (e) => {
    e.preventDefault();
    drop.classList.add('dragover');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length) handleFileSelect(fileInput.files[0]);
  });
  document.getElementById('file-remove').addEventListener('click', (e) => {
    e.stopPropagation();
    selectedFile = null;
    fileInput.value = '';
    document.getElementById('file-selected').style.display = 'none';
    document.querySelector('.file-drop-content').style.display = 'block';
  });

  function handleFileSelect(file) {
    if (file.size > 25 * 1024 * 1024) {
      toast('File too large for demo (max ~25 MB).', 'error');
      return;
    }
    selectedFile = file;
    document.getElementById('file-name').textContent = file.name;
    document.getElementById('file-selected').style.display = 'flex';
    document.querySelector('.file-drop-content').style.display = 'none';
  }

  // Detail modal
  document.getElementById('detail-close').addEventListener('click', () => closeModal('detail-modal'));
  document.getElementById('detail-modal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal('detail-modal');
  });

  // Search & filters
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  searchInput.addEventListener('input', () => {
    searchQuery = searchInput.value.trim();
    searchClear.style.display = searchQuery ? 'block' : 'none';
    renderMods();
  });
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    searchClear.style.display = 'none';
    renderMods();
  });

  document.querySelectorAll('.filter-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.filter;
      renderMods();
    });
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderMods();
  });

  // Keyboard
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('auth-modal');
      closeModal('upload-modal');
      closeModal('detail-modal');
    }
  });
}

// ---------- Init ----------
function init() {
  seedIfEmpty();
  restoreSession();
  bindEvents();
  updateUI();
  renderMods();
  initParticles();
}

document.addEventListener('DOMContentLoaded', init);
