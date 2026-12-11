"use strict";

const form = document.querySelector("#contact-form");
const nameInput = document.querySelector("#contact-name");
const emailInput = document.querySelector("#contact-email");
const messageInput = document.querySelector("#contact-message");
const alertBox = document.querySelector("#contact-alert");
const successBox = document.querySelector("#contact-success");
const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");

const validateName = (value) => {
  const name = String(value ?? "").trim();
  if (!name) return "Vui lòng nhập họ và tên.";
  if (name.length < 6) return "Họ và tên phải có ít nhất 6 ký tự.";
  return "";
};

const validateEmail = (value) => {
  const email = String(value ?? "").trim();
  if (!email) return "Vui lòng nhập email.";
  if (!email.includes("@")) return "Email phải có ký tự @.";

  const parts = email.split("@");
  if (parts.length !== 2) return "Email không hợp lệ.";

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart) return "Email không hợp lệ.";
  if (/\s/.test(email)) return "Email không hợp lệ.";
  if (!domainPart.includes(".") && domainPart !== "localhost") {
    return "Email không hợp lệ.";
  }

  return "";
};

const renderFieldState = (input, errorEl, message) => {
  if (!input || !errorEl) return;
  const hasError = Boolean(message);
  errorEl.textContent = message;
  errorEl.hidden = !hasError;
  input.classList.toggle("is-invalid", hasError);
};

const renderBanner = (el, text, visible) => {
  if (!el) return;
  if (typeof text === "string") el.textContent = text;
  el.hidden = !visible;
};

const resetMessages = () => {
  renderBanner(alertBox, "", false);
  renderBanner(successBox, "", false);
  renderFieldState(nameInput, nameError, "");
  renderFieldState(emailInput, emailError, "");
};

nameInput?.addEventListener("input", () => {
  renderFieldState(nameInput, nameError, "");
  renderBanner(alertBox, "", false);
});

emailInput?.addEventListener("input", () => {
  renderFieldState(emailInput, emailError, "");
  renderBanner(alertBox, "", false);
});

form?.addEventListener("submit", (event) => {
  event.preventDefault();
  resetMessages();

  const nameMessage = validateName(nameInput?.value);
  if (nameMessage) {
    renderFieldState(nameInput, nameError, nameMessage);
    renderBanner(alertBox, nameMessage, true);
    nameInput?.focus();
    return;
  }

  const emailMessage = validateEmail(emailInput?.value);
  if (emailMessage) {
    renderFieldState(emailInput, emailError, emailMessage);
    renderBanner(alertBox, emailMessage, true);
    emailInput?.focus();
    return;
  }

  renderBanner(successBox, "Liên hệ thành công", true);
  form.reset();
});