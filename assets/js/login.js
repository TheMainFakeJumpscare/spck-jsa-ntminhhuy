"use strict";

const USERS_KEY = "users";
const CURRENT_USER_KEY = "currentUser";
const AUTH_SESSION_KEY = "reading_books_auth_user_v1";

const form = document.querySelector("#login-form") || document.querySelector("form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const guestLoginPanel = document.getElementById("guest-login-panel");
const loggedInPanel = document.getElementById("logged-in-panel");
const loggedInEmailEl = document.getElementById("logged-in-email");
const logoutBtn = document.getElementById("logout-btn");
const navAuthLink = document.getElementById("nav-auth-link");
const authStatusNote = document.getElementById("auth-status-note");

function getCurrentUser() {
  try {
    const raw =
      localStorage.getItem(CURRENT_USER_KEY) || localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_) {
    return null;
  }
}

function saveLoginSession(user) {
  const payload = JSON.stringify(user);
  localStorage.setItem(CURRENT_USER_KEY, payload);
  localStorage.setItem(AUTH_SESSION_KEY, payload);
}

function clearLoginSession() {
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem(AUTH_SESSION_KEY);
}

function syncLoginStateUI() {
  const user = getCurrentUser();

  if (navAuthLink) {
    navAuthLink.textContent = user
      ? user.username || user.name || user.email || "Tài khoản"
      : "Đăng nhập";
  }

  if (user) {
    if (guestLoginPanel) guestLoginPanel.hidden = true;
    if (loggedInPanel) loggedInPanel.hidden = false;
    if (loggedInEmailEl) {
      loggedInEmailEl.textContent = user.email || user.username || "";
    }
    if (authStatusNote) {
      authStatusNote.textContent = "Trạng thái: Đã đăng nhập (chế độ Login).";
    }
  } else {
    if (guestLoginPanel) guestLoginPanel.hidden = false;
    if (loggedInPanel) loggedInPanel.hidden = true;
    if (authStatusNote) {
      authStatusNote.textContent = "Trạng thái: Khách (chế độ Logout).";
    }
  }
}

function showMessage(text, type) {
  let loginMessage = document.getElementById("login-message");

  if (!loginMessage && form) {
    loginMessage = document.createElement("p");
    loginMessage.id = "login-message";
    loginMessage.setAttribute("role", "status");
    loginMessage.setAttribute("aria-live", "polite");
    const submitBtn = form.querySelector("button[type='submit']");
    if (submitBtn) {
      submitBtn.insertAdjacentElement("afterend", loginMessage);
    } else {
      form.appendChild(loginMessage);
    }
  }

  if (!loginMessage) return;

  loginMessage.textContent = text;
  loginMessage.className = `login-message ${type}`;

  loginMessage.style.display = "block";
  loginMessage.style.marginTop = "0.85rem";
  loginMessage.style.padding = "0.65rem 0.9rem";
  loginMessage.style.borderRadius = "0.5rem";
  loginMessage.style.fontSize = "0.875rem";
  loginMessage.style.fontWeight = "500";
  loginMessage.style.textAlign = "center";

  if (type === "success") {
    loginMessage.style.color = "#214f52";
    loginMessage.style.backgroundColor = "#eef6f4";
    loginMessage.style.border = "1px solid #2f6f73";
  } else {
    loginMessage.style.color = "#c2410c";
    loginMessage.style.backgroundColor = "#fff5f2";
    loginMessage.style.border = "1px solid #f5c2b3";
  }
}

function hideMessage() {
  const loginMessage = document.getElementById("login-message");
  if (loginMessage) {
    loginMessage.style.display = "none";
    loginMessage.textContent = "";
    loginMessage.className = "login-message mt-3 mb-0";
  }
}

[emailInput, passwordInput].forEach((input) => {
  if (input) {
    input.addEventListener("input", hideMessage);
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    clearLoginSession();
    if (form) form.reset();
    hideMessage();
    syncLoginStateUI();
  });
}

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const emailVal = emailInput ? emailInput.value.trim().toLowerCase() : "";
    const passwordVal = passwordInput ? passwordInput.value.trim() : "";

    let users = [];
    try {
      const usersRaw = localStorage.getItem(USERS_KEY);
      const parsed = usersRaw ? JSON.parse(usersRaw) : [];
      users = Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      users = [];
    }

    if (users.length === 0) {
      showMessage("No user found", "error");
      return;
    }

    const existingUser = users.find(
      (user) =>
        user &&
        typeof user.email === "string" &&
        user.email.toLowerCase() === emailVal &&
        user.password === passwordVal
    );

    if (existingUser) {
      saveLoginSession(existingUser);
      syncLoginStateUI();
      showMessage("Sign in successful!", "success");

      setTimeout(() => {
        location.href = "./index.html";
      }, 600);
    } else {
      showMessage("Email or password is incorrect", "error");
    }
  });
}

syncLoginStateUI();