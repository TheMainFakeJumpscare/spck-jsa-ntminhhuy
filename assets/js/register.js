"use strict";

const REG_USERS_KEY = "users";
const REG_CURRENT_USER_KEY = "currentUser";
const REG_AUTH_SESSION_KEY = "reading_books_auth_user_v1";
const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const registerForm = document.querySelector("#register-form") || document.querySelector("form");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");
const guestRegisterPanel = document.getElementById("guest-register-panel");
const loggedInPanel = document.getElementById("logged-in-panel");
const loggedInEmailEl = document.getElementById("logged-in-email");
const logoutBtn = document.getElementById("logout-btn");
const navAuthLink = document.getElementById("nav-auth-link");
const authStatusNote = document.getElementById("auth-status-note");

function isValidEmailFormat(email) {
  return VALID_EMAIL_REGEX.test(email);
}

function getRegCurrentUser() {
  try {
    const raw =
      localStorage.getItem(REG_CURRENT_USER_KEY) ||
      localStorage.getItem(REG_AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (_) {
    return null;
  }
}

function clearRegSession() {
  localStorage.removeItem(REG_CURRENT_USER_KEY);
  localStorage.removeItem(REG_AUTH_SESSION_KEY);
}

function syncRegisterStateUI() {
  const user = getRegCurrentUser();

  if (navAuthLink) {
    navAuthLink.textContent = user
      ? user.username || user.name || user.email || "Tài khoản"
      : "Đăng nhập";
  }

  if (user) {
    if (guestRegisterPanel) guestRegisterPanel.hidden = true;
    if (loggedInPanel) loggedInPanel.hidden = false;
    if (loggedInEmailEl) {
      loggedInEmailEl.textContent = user.email || user.username || "";
    }
    if (authStatusNote) {
      authStatusNote.textContent = "Trạng thái: Đã đăng nhập (chế độ Login).";
    }
  } else {
    if (guestRegisterPanel) guestRegisterPanel.hidden = false;
    if (loggedInPanel) loggedInPanel.hidden = true;
    if (authStatusNote) {
      authStatusNote.textContent = "Trạng thái: Khách (chế độ Logout).";
    }
  }
}

function showRegisterMessage(text, type) {
  let msgEl = document.getElementById("register-message");

  if (!msgEl && registerForm) {
    msgEl = document.createElement("p");
    msgEl.id = "register-message";
    msgEl.setAttribute("role", "status");
    msgEl.setAttribute("aria-live", "polite");
    const submitBtn = registerForm.querySelector("button[type='submit']");
    if (submitBtn) {
      submitBtn.insertAdjacentElement("afterend", msgEl);
    } else {
      registerForm.appendChild(msgEl);
    }
  }

  if (!msgEl) return;

  msgEl.textContent = text;
  msgEl.className = `register-message ${type}`;
  msgEl.style.display = "block";
  msgEl.style.marginTop = "0.85rem";
  msgEl.style.padding = "0.65rem 0.9rem";
  msgEl.style.borderRadius = "0.5rem";
  msgEl.style.fontSize = "0.875rem";
  msgEl.style.fontWeight = "500";
  msgEl.style.textAlign = "center";

  if (type === "success") {
    msgEl.style.color = "#214f52";
    msgEl.style.backgroundColor = "#eef6f4";
    msgEl.style.border = "1px solid #2f6f73";
  } else {
    msgEl.style.color = "#c2410c";
    msgEl.style.backgroundColor = "#fff5f2";
    msgEl.style.border = "1px solid #f5c2b3";
  }
}

function hideRegisterMessage() {
  const msgEl = document.getElementById("register-message");
  if (msgEl) {
    msgEl.style.display = "none";
    msgEl.textContent = "";
    msgEl.className = "register-message mt-3 mb-0";
  }
}

[usernameInput, emailInput, passwordInput, confirmPasswordInput].forEach((input) => {
  if (input) {
    input.addEventListener("input", hideRegisterMessage);
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    clearRegSession();
    if (registerForm) registerForm.reset();
    hideRegisterMessage();
    syncRegisterStateUI();
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = usernameInput ? usernameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const password = passwordInput ? passwordInput.value : "";
    const confirmPassword = confirmPasswordInput ? confirmPasswordInput.value : "";

    const lowerCaseLetter = /[a-z]/g;
    const upperCaseLetter = /[A-Z]/g;
    const numbers = /[0-9]/g;

    let users = [];
    if (localStorage.getItem(REG_USERS_KEY)) {
      try {
        const parsed = JSON.parse(localStorage.getItem(REG_USERS_KEY));
        users = Array.isArray(parsed) ? parsed : [];
      } catch (_) {
        users = [];
      }
    }

    const emailAlreadyExists = users.some(
      (u) => u && typeof u.email === "string" && u.email.toLowerCase() === email.toLowerCase()
    );

    if (username.length < 6) {
      showRegisterMessage("Username must be at least 6 characters", "error");
      alert("Username must be at least 6 characters");
    } else if (!email) {
      showRegisterMessage("Please enter your email", "error");
      alert("Please enter your email");
    } else if (!isValidEmailFormat(email)) {
      showRegisterMessage("Please enter a valid email address", "error");
      alert("Please enter a valid email address");
    } else if (emailAlreadyExists) {
      showRegisterMessage("Email is already registered", "error");
      alert("Email is already registered");
    } else if (password.length < 8) {
      showRegisterMessage("Password must be at least 8 characters", "error");
      alert("Password must be at least 8 characters");
    } else if (!password.match(lowerCaseLetter)) {
      showRegisterMessage("Password must contain a lowercase letter", "error");
      alert("Password must contain a lowercase letter");
    } else if (!password.match(upperCaseLetter)) {
      showRegisterMessage("Password must contain a uppercase letter", "error");
      alert("Password must contain a uppercase letter");
    } else if (!password.match(numbers)) {
      showRegisterMessage("Password must contain a number or special character", "error");
      alert("Password must contain a number or special character");
    } else if (confirmPassword !== password) {
      showRegisterMessage("Confirm password does not match", "error");
      alert("Confirm password does not match");
    } else {
      users.push({
        email,
        password,
        username,
      });

      localStorage.setItem(REG_USERS_KEY, JSON.stringify(users));
      showRegisterMessage("User created successfully, please login", "success");
      alert("User created successfully, please login");
      location.href = "./login.html";
    }
  });
}

syncRegisterStateUI();