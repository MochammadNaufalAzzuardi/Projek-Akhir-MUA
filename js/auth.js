window.MUA = window.MUA || {};

(function () {
  const SESSION_KEY = "mua_app_session_v1";

  const USERS = [
    {
      username: "owner",
      password: "owner123",
      name: "Owner Studio",
      role: "Owner",
      allowedTabs: ["jadwal", "pengeluaran", "rekap"],
    },
    {
      username: "admin",
      password: "admin123",
      name: "Admin Jadwal",
      role: "Admin",
      allowedTabs: ["jadwal"],
    },
  ];

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY)) || null;
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  function login(username, password) {
    const found = USERS.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );
    if (!found) return null;

    const session = {
      username: found.username,
      name: found.name,
      role: found.role,
      allowedTabs: found.allowedTabs,
    };
    saveSession(session);
    return session;
  }

  function logout() {
    clearSession();
    applyRoleUI();
  }

  function canAccess(tabName) {
    const session = getSession();
    if (!session || !Array.isArray(session.allowedTabs)) return false;
    return session.allowedTabs.includes(tabName);
  }

  function applyRoleUI() {
    const session = getSession();
    const loginScreen = document.getElementById("login-screen");
    const appShell = document.getElementById("app-shell");

    if (!session) {
      loginScreen.classList.remove("hidden");
      appShell.classList.add("hidden");
      return false;
    }

    loginScreen.classList.add("hidden");
    appShell.classList.remove("hidden");

    const userNameEl = document.getElementById("current-user-name");
    const userRoleEl = document.getElementById("current-user-role");
    if (userNameEl) userNameEl.textContent = session.name;
    if (userRoleEl) {
      userRoleEl.textContent = session.role;
      userRoleEl.classList.toggle("role-owner", session.role === "Owner");
      userRoleEl.classList.toggle("role-admin", session.role === "Admin");
    }

    // Sembunyikan menu & elemen khusus Owner jika yang login adalah Admin
    document.querySelectorAll("[data-tab]").forEach((navBtn) => {
      const allowed = canAccess(navBtn.dataset.tab);
      navBtn.classList.toggle("hidden", !allowed);
    });

    document.querySelectorAll("[data-owner-only]").forEach((el) => {
      el.classList.toggle("hidden", session.role !== "Owner");
    });

    return true;
  }

  function bindAuthEvents(onLoginSuccess) {
    const loginForm = document.getElementById("login-form");
    const errorEl = document.getElementById("login-error");

    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("login-username").value;
        const password = document.getElementById("login-password").value;

        const session = login(username, password);
        if (!session) {
          errorEl.textContent = "Username atau password salah.";
          errorEl.classList.remove("hidden");
          return;
        }

        errorEl.classList.add("hidden");
        loginForm.reset();
        applyRoleUI();
        if (typeof onLoginSuccess === "function") onLoginSuccess(session);
      });
    }

    const logoutBtn = document.getElementById("btn-logout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        logout();
      });
    }
  }

  window.MUA.auth = {
    getSession,
    login,
    logout,
    canAccess,
    applyRoleUI,
    bindAuthEvents,
  };

  // Auto-init sementara sebelum app.js terpasang penuh
  document.addEventListener("DOMContentLoaded", () => {
    if (!window.MUA._appInitialized) {
      applyRoleUI();
      bindAuthEvents();
    }
  });
})();
