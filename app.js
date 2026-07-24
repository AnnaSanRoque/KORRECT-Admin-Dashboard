// ---------------------------------------------------------------------------
// Mock Seed Data with Player Points for Leaderboard
// ---------------------------------------------------------------------------
const SEED_USERS = [
  { id: "usr_8f2a", username: "ShadowRider99", email: "shadowrider99@mail.com", status: "active", online: true, joinDate: "2024-01-14", lastActive: "2m ago", playtime: "312h", points: 98400 },
  { id: "usr_2c91", username: "QuantumFalcon", email: "qfalcon@mail.com", status: "active", online: true, joinDate: "2023-11-02", lastActive: "5m ago", playtime: "890h", points: 142000 },
  { id: "usr_71bd", username: "NoScopeNancy", email: "nancy.n@mail.com", status: "suspended", online: false, joinDate: "2024-03-22", lastActive: "1d ago", playtime: "44h", points: 12300 },
  { id: "usr_a03e", username: "GravelThrone", email: "g.throne@mail.com", status: "banned", online: false, joinDate: "2022-08-09", lastActive: "14d ago", playtime: "1204h", points: 210500 },
  { id: "usr_c519", username: "PixelWraith", email: "wraith.px@mail.com", status: "active", online: false, joinDate: "2024-05-30", lastActive: "31m ago", playtime: "76h", points: 45200 },
  { id: "usr_66f0", username: "IronCladIvy", email: "ivy.iron@mail.com", status: "active", online: true, joinDate: "2023-06-17", lastActive: "just now", playtime: "534h", points: 115000 },
  { id: "usr_d422", username: "VoidStalker", email: "voidstalker@mail.com", status: "banned", online: false, joinDate: "2021-12-01", lastActive: "60d ago", playtime: "2011h", points: 189000 },
  { id: "usr_9b7c", username: "MossyTurbine", email: "mossy.t@mail.com", status: "active", online: false, joinDate: "2024-02-11", lastActive: "3h ago", playtime: "150h", points: 67800 },
  { id: "usr_1e58", username: "CalicoDrift", email: "calico.d@mail.com", status: "suspended", online: false, joinDate: "2023-09-25", lastActive: "2d ago", playtime: "98h", points: 31000 },
  { id: "usr_5aa3", username: "EmberVaultX", email: "embervault@mail.com", status: "active", online: true, joinDate: "2024-04-19", lastActive: "just now", playtime: "212h", points: 88900 },
];

const STATUS_META = {
  active:    { label: "Active", fg: "var(--ok)" },
  suspended: { label: "Suspended", fg: "var(--warn)" },
  banned:    { label: "Banned", fg: "var(--danger)" },
};
const STATUS_BG = {
  active: "rgba(16,185,129,0.12)",
  suspended: "rgba(245,158,11,0.12)",
  banned: "rgba(239,68,68,0.12)",
};

const CONFIRM_COPY = {
  ban: { title: "Ban this account?", desc: "The user will lose access immediately across every connected game.", cta: "Ban account", cls: "btn-danger" },
  delete: { title: "Delete this account?", desc: "This permanently removes the account and cannot be undone.", cta: "Delete account", cls: "btn-danger" },
  suspend: { title: "Suspend this account?", desc: "The user is temporarily locked out until reactivated.", cta: "Suspend account", cls: "btn-warn" },
  reactivate: { title: "Reactivate this account?", desc: "Access is restored immediately.", cta: "Reactivate", cls: "btn-ok" },
};

function timeNow() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

function esc(str) {
  const div = document.createElement("div");
  div.textContent = String(str);
  return div.innerHTML;
}

// ---------------------------------------------------------------------------
// Application State
// ---------------------------------------------------------------------------
const state = {
  authenticated: false,
  authMode: "login", // 'login' | 'register'
  admin: null,
  users: SEED_USERS.slice(),
  query: "",
  statusFilter: "all",
  selected: null,
  confirmAction: null,
  reason: "",
  log: [{ time: timeNow(), action: "SESSION_START", target: "—", admin: "System", reason: "Admin panel initialized" }],
  tab: "home", // Updated tab order: 'home' | 'users' | 'analytics' | 'log'
};

function getUser(id) { return state.users.find(u => u.id === id) || null; }

function counts() {
  return {
    total: state.users.length,
    active: state.users.filter(u => u.status === "active").length,
    suspended: state.users.filter(u => u.status === "suspended").length,
    banned: state.users.filter(u => u.status === "banned").length,
    online24h: 842,
    activeSessions: state.users.filter(u => u.online).length
  };
}

function filteredUsers() {
  const q = state.query.trim().toLowerCase();
  return state.users.filter(u => {
    const matchesQuery = q === "" || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.id.toLowerCase().includes(q);
    const matchesStatus = state.statusFilter === "all" || u.status === state.statusFilter;
    return matchesQuery && matchesStatus;
  });
}

function pushLog(action, target, reasonText) {
  state.log = [{ time: timeNow(), action, target, admin: state.admin ? state.admin.username : "Admin", reason: reasonText || "—" }, ...state.log].slice(0, 50);
}

function applyAction(type, userId, reasonText) {
  const user = getUser(userId);
  if (!user) return;
  if (type === "delete") {
    state.users = state.users.filter(u => u.id !== userId);
    pushLog("ACCOUNT_DELETED", user.username, reasonText);
  } else if (type === "ban") {
    user.status = "banned"; user.online = false;
    pushLog("ACCOUNT_BANNED", user.username, reasonText);
  } else if (type === "suspend") {
    user.status = "suspended";
    pushLog("ACCOUNT_SUSPENDED", user.username, reasonText);
  } else if (type === "reactivate") {
    user.status = "active";
    pushLog("ACCOUNT_REACTIVATED", user.username, reasonText);
  }
  state.confirmAction = null;
  state.reason = "";
  state.selected = null;
}

// ---------------------------------------------------------------------------
// Render Components
// ---------------------------------------------------------------------------
function icon(name, size = 18) {
  return `<i data-lucide="${name}" style="width:${size}px;height:${size}px"></i>`;
}

function renderAuth() {
  const isReg = state.authMode === "register";
  return `
    <div class="auth-wrapper">
      <div class="auth-card">
        <div class="auth-brand">${icon("shield", 28)} KORRECT ADMIN</div>
        <h2 style="font-size: 18px; margin-bottom: 6px; text-align: center;">${isReg ? "Create Admin Account" : "Admin Login"}</h2>
        <p style="font-size: 13px; color: var(--muted); margin-bottom: 24px; text-align: center;">
          ${isReg ? "Register a new administrative console user." : "Sign in with your administrative credentials."}
        </p>
        
        <form id="auth-form">
          ${isReg ? `
            <div class="form-group">
              <label>Admin Username</label>
              <input type="text" id="auth-username" placeholder="e.g. admin_korrect" required />
            </div>
          ` : ""}
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="auth-email" placeholder="admin@korrect.io" required />
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="auth-password" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%; margin-top:16px;">
            ${isReg ? "Register & Launch Dashboard" : "Login"}
          </button>
        </form>

        <div style="text-align: center; margin-top: 20px;">
          <button id="toggle-auth-mode" style="background:none; border:none; color:var(--primary); font-size:13px; cursor:pointer;">
            ${isReg ? "Already have an account? Login" : "Need to register an admin account?"}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderStatusBadge(status) {
  const m = STATUS_META[status];
  return `<span class="badge" style="background:${STATUS_BG[status]};color:${m.fg}">
    <span class="pulse-dot" style="background:${m.fg}"></span>${m.label}
  </span>`;
}

function renderStatCard(iconName, label, value) {
  return `<div class="stat-card">
    <div class="label-row">${icon(iconName, 16)}<span>${label}</span></div>
    <div class="value">${value}</div>
  </div>`;
}

// Combo Line-Bar Graph Rendering
function renderLineBarChart() {
  const hours = ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00", "Now"];
  const barValues = [40, 25, 60, 85, 95, 70, 55];
  const lineValues = [30, 45, 50, 75, 85, 90, 65]; // Line trends

  // Generating SVG points for line chart
  const points = lineValues.map((val, idx) => {
    const x = (idx / (lineValues.length - 1)) * 100;
    const y = 100 - val; // inverted for SVG coordinates
    return `${x}%,${y}%`;
  }).join(" ");

  return `
    <div class="chart-card">
      <div class="chart-title">${icon("trending-up", 18)} Player Activity & Load (Line-Bar Trend)</div>
      <div class="line-bar-container">
        <svg class="chart-svg-overlay" preserveAspectRatio="none" viewBox="0 0 100 100">
          <polyline points="${lineValues.map((v, i) => `${(i / (lineValues.length - 1)) * 100},${100 - v}`).join(" ")}" 
                    fill="none" stroke="#FF6B00" stroke-width="3" />
        </svg>
        <div class="bar-chart">
          ${barValues.map((v, i) => `
            <div class="bar-col">
              <div class="bar" style="height: ${v}%;"></div>
              <span class="bar-label">${hours[i]}</span>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

// Leaderboard Display (Highest Points System)
function renderLeaderboard() {
  const topUsers = state.users.slice().sort((a, b) => b.points - a.points).slice(0, 5);
  
  return `
    <div class="chart-card">
      <div class="chart-title">${icon("trophy", 18)} Top Player Ranking</div>
      <div class="leaderboard-list">
        ${topUsers.map((u, i) => `
          <div class="leaderboard-item">
            <div style="display:flex; align-items:center; gap:10px;">
              <div class="rank-badge ${i === 0 ? 'top-1' : i === 1 ? 'top-2' : i === 2 ? 'top-3' : ''}">${i + 1}</div>
              <div>
                <div style="font-weight:600; font-size:13.5px;">${esc(u.username)}</div>
                <div style="font-size:11px; color:var(--muted);">${esc(u.id)}</div>
              </div>
            </div>
            <div style="font-family:var(--font-mono); font-weight:700; color:var(--primary); font-size:14px;">
              ${u.points.toLocaleString()} pts
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderHomeTab() {
  const c = counts();
  return `
    <div class="stat-row">
      ${renderStatCard("users", "Total Registered", c.total)}
      ${renderStatCard("zap", "24h Active Users", c.online24h)}
      ${renderStatCard("wifi", "Current Sessions", c.activeSessions)}
      ${renderStatCard("alert-circle", "Banned Accounts", c.banned)}
    </div>
    <div class="analytics-grid">
      ${renderLineBarChart()}
      <div class="chart-card">
        <div class="chart-title">${icon("activity", 18)} System Overview</div>
        <div style="display:flex; flex-direction:column; gap:16px; margin-top: 10px;">
          <div><span style="font-size:13px; color:var(--muted);">Database Health</span><br/><strong style="font-size:15px;">Optimal (99.9%)</strong></div>
          <div><span style="font-size:13px; color:var(--muted);">Server Load</span><br/><strong style="font-size:15px;">34% Capacity</strong></div>
          <div><span style="font-size:13px; color:var(--muted);">Active Regions</span><br/><strong style="font-size:15px;">US-East / Asia-Pacific</strong></div>
        </div>
      </div>
    </div>
  `;
}

function renderUserRow(u) {
  const actions = [];
  if (u.status !== "suspended" && u.status !== "banned") {
    actions.push(`<button class="icon-btn" title="Suspend" data-action="suspend" data-user="${u.id}">${icon("pause-circle", 15)}</button>`);
  }
  if (u.status === "suspended") {
    actions.push(`<button class="icon-btn" title="Reactivate" data-action="reactivate" data-user="${u.id}">${icon("user-check", 15)}</button>`);
  }
  if (u.status !== "banned") {
    actions.push(`<button class="icon-btn danger" title="Ban" data-action="ban" data-user="${u.id}">${icon("ban", 15)}</button>`);
  }
  if (u.status === "banned") {
    actions.push(`<button class="icon-btn" title="Reactivate" data-action="reactivate" data-user="${u.id}">${icon("user-check", 15)}</button>`);
  }
  actions.push(`<button class="icon-btn danger" title="Delete" data-action="delete" data-user="${u.id}">${icon("trash-2", 15)}</button>`);

  return `<tr class="row">
    <td>
      <button class="user-cell" data-view="${u.id}">
        <div class="avatar">${esc(u.username.slice(0, 2).toUpperCase())}</div>
        <div>
          <div class="user-name">${esc(u.username)}</div>
          <div class="user-id">${esc(u.id)}</div>
        </div>
      </button>
    </td>
    <td>${renderStatusBadge(u.status)}</td>
    <td class="muted-cell">${esc(u.lastActive)}</td>
    <td class="mono-cell">${esc(u.playtime)}</td>
    <td class="td-right"><div class="row-actions">${actions.join("")}</div></td>
  </tr>`;
}

function renderUsersTab() {
  const rows = filteredUsers();
  return `
    <div class="toolbar">
      <div class="search-box">
        ${icon("search", 16)}
        <input id="search-input" placeholder="Search accounts..." value="${esc(state.query)}" />
      </div>
      <div class="filter-group">
        ${["all", "active", "suspended", "banned"].map(s => `
          <button class="filter-chip ${state.statusFilter === s ? "active" : ""}" data-filter="${s}">
            ${s === "all" ? "All" : STATUS_META[s].label}
          </button>`).join("")}
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>User</th><th>Status</th><th>Last active</th><th>Playtime</th><th class="right">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length ? rows.map(renderUserRow).join("") : `<tr><td colspan="5" class="empty-cell" style="text-align:center; padding:24px; color:var(--muted);">No matching accounts.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function renderAnalyticsTab() {
  const c = counts();
  return `
    <div class="stat-row">
      ${renderStatCard("users", "24h Active Players", c.online24h)}
      ${renderStatCard("clock", "Avg. Session Time", "42 mins")}
      ${renderStatCard("trending-up", "Retention Rate", "68.4%")}
      ${renderStatCard("award", "Highest Score Today", "210,500")}
    </div>
    <div class="analytics-grid">
      ${renderLineBarChart()}
      ${renderLeaderboard()}
    </div>
  `;
}

function renderAuditLogTab() {
  return `<div class="terminal">
    <div class="terminal-head">${icon("terminal", 16)}<span>game_moderation_feed.log</span></div>
    <div class="terminal-body">
      ${state.log.map(entry => `
        <div class="log-line">
          <span class="t">[${entry.time}]</span>
          <span style="color:var(--secondary)">${entry.action}</span>
          <span>→ ${esc(entry.target)}</span>
          <span class="t">by ${esc(entry.admin)}</span>
          ${entry.reason !== "—" ? `<span class="t"> · "${esc(entry.reason)}"</span>` : ""}
        </div>`).join("")}
    </div>
  </div>`;
}

function renderDrawer() {
  if (!state.selected) return "";
  const u = getUser(state.selected);
  if (!u) return "";

  return `<div class="drawer-overlay" id="drawer-overlay">
    <div class="drawer" id="drawer-panel">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
        <h3 style="margin:0; font-size:18px;">User Profile</h3>
        <button id="drawer-close" style="background:none; border:none; cursor:pointer;">${icon("x", 18)}</button>
      </div>
      <div>
        <div style="font-weight:700; font-size:18px;">${esc(u.username)}</div>
        <div style="font-size:13px; color:var(--muted);">${esc(u.id)}</div>
      </div>
      <div style="margin-top:24px; display:flex; flex-direction:column; gap:16px;">
        <div>Status: ${renderStatusBadge(u.status)}</div>
        <div style="font-size:14px;">High Score: <strong style="color:var(--primary);">${u.points.toLocaleString()} pts</strong></div>
        <div style="font-size:14px;">Email: <strong>${esc(u.email)}</strong></div>
        <div style="font-size:14px;">Joined: <strong>${esc(u.joinDate)}</strong></div>
        <div style="font-size:14px;">Playtime: <strong>${esc(u.playtime)}</strong></div>
      </div>
    </div>
  </div>`;
}

function renderModal() {
  if (!state.confirmAction) return "";
  const { type, userId } = state.confirmAction;
  const user = getUser(userId);
  if (!user) return "";
  const copy = CONFIRM_COPY[type];
  const needsReason = type === "ban" || type === "delete";

  return `<div class="modal-overlay" id="modal-overlay">
    <div class="modal" id="modal-panel">
      <h3 style="margin:0 0 10px; font-size:16px;">${copy.title}</h3>
      <p style="color:var(--muted); font-size:13px; margin:0 0 14px;">${copy.desc}</p>
      ${needsReason ? `<textarea class="reason-input" id="reason-input" rows="3" placeholder="Reason for action...">${esc(state.reason)}</textarea>` : ""}
      <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
        <button class="btn btn-ghost" id="modal-cancel">Cancel</button>
        <button class="btn ${copy.cls}" id="modal-confirm">${copy.cta}</button>
      </div>
    </div>
  </div>`;
}

function render() {
  const root = document.getElementById("root");

  if (!state.authenticated) {
    root.innerHTML = renderAuth();
    if (window.lucide) lucide.createIcons();
    attachAuthListeners();
    return;
  }

  root.innerHTML = `
    <div class="root">
      <aside class="sidebar">
        <div class="brand">${icon("shield", 22)}<span>KORRECT<br/>Admin Dashboard</span></div>
        
        <div class="admin-profile">
          <div class="admin-avatar">${esc((state.admin?.username || "A").slice(0, 2).toUpperCase())}</div>
          <div class="admin-info">
            <span class="admin-name">${esc(state.admin?.username || "Admin")}</span>
            <span class="admin-role">System Admin</span>
          </div>
        </div>

        <nav class="nav">
          <button class="nav-item ${state.tab === "home" ? "active" : ""}" data-tab="home">${icon("home", 18)}<span>Home</span></button>
          <button class="nav-item ${state.tab === "users" ? "active" : ""}" data-tab="users">${icon("users", 18)}<span>Users</span></button>
          <button class="nav-item ${state.tab === "analytics" ? "active" : ""}" data-tab="analytics">${icon("bar-chart-3", 18)}<span>Game Analytics</span></button>
          <button class="nav-item ${state.tab === "log" ? "active" : ""}" data-tab="log">${icon("scroll-text", 18)}<span>Audit Logs</span></button>
        </nav>
        
        <div class="sidebar-foot">
          <button id="logout-btn" style="width:100%; background:none; border:none; color:var(--danger); font-size:13px; cursor:pointer; text-align:left; padding:6px 0; display:flex; align-items:center; gap:8px;">
            ${icon("log-out", 14)} Sign Out
          </button>
        </div>
      </aside>

      <main class="main">
        <header class="topbar">
          <h1 class="title">${state.tab === 'home' ? 'Home Dashboard' : state.tab === 'analytics' ? 'Game Analytics' : state.tab === 'log' ? 'Audit Logs' : 'User Account Management'}</h1>
          <p class="subtitle">Administrative management and real-time monitoring console</p>
        </header>

        ${state.tab === "home" ? renderHomeTab() : ""}
        ${state.tab === "users" ? renderUsersTab() : ""}
        ${state.tab === "analytics" ? renderAnalyticsTab() : ""}
        ${state.tab === "log" ? renderAuditLogTab() : ""}
      </main>
    </div>
    ${renderDrawer()}
    ${renderModal()}
  `;

  if (window.lucide) lucide.createIcons();
  attachAppListeners();
}

// ---------------------------------------------------------------------------
// Event Listeners
// ---------------------------------------------------------------------------
function attachAuthListeners() {
  const form = document.getElementById("auth-form");
  const toggle = document.getElementById("toggle-auth-mode");

  if (toggle) {
    toggle.addEventListener("click", () => {
      state.authMode = state.authMode === "login" ? "register" : "login";
      render();
    });
  }

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("auth-email").value;
      const username = state.authMode === "register" 
        ? document.getElementById("auth-username").value 
        : email.split("@")[0];

      state.admin = { username, email };
      state.authenticated = true;
      pushLog("ADMIN_LOGIN", username, "Session initialized");
      render();
    });
  }
}

function attachAppListeners() {
  const root = document.getElementById("root");

  // Navigation
  root.querySelectorAll("[data-tab]").forEach(btn => {
    btn.addEventListener("click", () => { state.tab = btn.dataset.tab; render(); });
  });

  // Logout
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      state.authenticated = false;
      state.admin = null;
      render();
    });
  }

  // Users Tab Search & Filters
  const search = document.getElementById("search-input");
  if (search) {
    search.addEventListener("input", () => {
      state.query = search.value;
      const pos = search.selectionStart;
      render();
      const again = document.getElementById("search-input");
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    });
  }

  root.querySelectorAll("[data-filter]").forEach(btn => {
    btn.addEventListener("click", () => { state.statusFilter = btn.dataset.filter; render(); });
  });

  // View & Actions
  root.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => { state.selected = btn.dataset.view; render(); });
  });

  root.querySelectorAll("[data-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.confirmAction = { type: btn.dataset.action, userId: btn.dataset.user };
      render();
    });
  });

  // Modals / Drawer
  const drawerClose = document.getElementById("drawer-close");
  if (drawerClose) drawerClose.addEventListener("click", () => { state.selected = null; render(); });

  const modalCancel = document.getElementById("modal-cancel");
  if (modalCancel) modalCancel.addEventListener("click", () => { state.confirmAction = null; render(); });

  const modalConfirm = document.getElementById("modal-confirm");
  if (modalConfirm) modalConfirm.addEventListener("click", () => {
    if (state.confirmAction) applyAction(state.confirmAction.type, state.confirmAction.userId, state.reason);
    render();
  });
}

// Initial Call
render();