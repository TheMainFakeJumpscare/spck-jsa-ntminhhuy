"use strict";

const CART_KEY = "reading_books_cart_v1";
const SHIPPING_FEE = 149000;
const MIN_NAME_LENGTH = 6;
const MIN_ADDRESS_LENGTH = 10;
const PHONE_PATTERN = /^[0-9]{10}$/;

const form = document.querySelector("#checkout-form");
const fullnameInput = document.querySelector("#fullname");
const fullnameError = document.querySelector("#fullname-error");
const phoneInput = document.querySelector("#phone");
const phoneError = document.querySelector("#phone-error");
const addressInput = document.querySelector("#address");
const addressError = document.querySelector("#address-error");
const orderSuccess = document.querySelector("#order-success");
const emptyState = document.querySelector("#checkout-empty-state");
const filledState = document.querySelector("#checkout-filled-state");
const summaryText = document.querySelector("#checkout-summary-text");
const itemsList = document.querySelector("#checkout-items-list");
const subtotalEl = document.querySelector("#checkout-subtotal");
const shippingEl = document.querySelector("#checkout-shipping");
const totalEl = document.querySelector("#checkout-total");
const badgeEl = document.querySelector("#cart-badge");

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN").format(Number(amount) || 0) + " ₫";
}

function getCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

function setFieldState(input, errorEl, isValid) {
  if (input) {
    input.classList.toggle("is-invalid", !isValid);
    input.classList.toggle("is-valid", isValid);
  }
  if (errorEl) {
    errorEl.style.display = isValid ? "none" : "block";
  }
}

function validateFullname() {
  if (!fullnameInput) {
    return false;
  }

  const name = fullnameInput.value.trim();
  const isValid = name.length >= MIN_NAME_LENGTH;
  setFieldState(fullnameInput, fullnameError, isValid);
  return isValid;
}

function validatePhone() {
  if (!phoneInput) {
    return false;
  }

  const phone = phoneInput.value.trim();
  const isValid = PHONE_PATTERN.test(phone);
  setFieldState(phoneInput, phoneError, isValid);
  return isValid;
}

function validateAddress() {
  if (!addressInput) {
    return false;
  }

  const address = addressInput.value.trim();
  const isValid = address.length >= MIN_ADDRESS_LENGTH;
  setFieldState(addressInput, addressError, isValid);
  return isValid;
}

function renderCheckout() {
  const cart = getCart();
  const distinctCount = cart.length;
  const totalQty = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );
  const shipping = distinctCount > 0 ? SHIPPING_FEE : 0;
  const total = subtotal + shipping;

  if (badgeEl) {
    badgeEl.textContent = String(totalQty);
    badgeEl.hidden = totalQty <= 0;
  }

  if (summaryText) {
    summaryText.textContent = `Đang thanh toán ${distinctCount} đầu sách (${totalQty} cuốn).`;
  }

  if (distinctCount === 0) {
    if (emptyState) emptyState.hidden = false;
    if (filledState) filledState.hidden = true;
    return;
  }

  if (emptyState) emptyState.hidden = true;
  if (filledState) filledState.hidden = false;

  if (itemsList) {
    itemsList.textContent = "";

    cart.forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const price = Number(item.price) || 0;

      const row = document.createElement("div");
      row.className = "d-flex justify-content-between align-items-center border-bottom pb-2";

      const titleEl = document.createElement("span");
      titleEl.className = "small fw-medium";
      titleEl.textContent = `${item.title || "Sách"} × ${qty}`;

      const linePriceEl = document.createElement("span");
      linePriceEl.className = "small fw-semibold";
      linePriceEl.textContent = formatVND(price * qty);

      row.appendChild(titleEl);
      row.appendChild(linePriceEl);
      itemsList.appendChild(row);
    });
  }

  if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
  if (shippingEl) shippingEl.textContent = formatVND(shipping);
  if (totalEl) totalEl.textContent = formatVND(total);
}

function attachLiveValidation(input, validator) {
  if (!input) return;
  input.addEventListener("input", () => {
    if (input.classList.contains("is-invalid") || input.classList.contains("is-valid")) {
      validator();
    }
  });
}

attachLiveValidation(fullnameInput, validateFullname);
attachLiveValidation(phoneInput, validatePhone);
attachLiveValidation(addressInput, validateAddress);

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const cart = getCart();
    if (cart.length === 0) {
      return;
    }

    const isNameValid = validateFullname();
    const isPhoneValid = validatePhone();
    const isAddressValid = validateAddress();

    if (!isNameValid) {
      if (fullnameInput) fullnameInput.focus();
      return;
    }
    if (!isPhoneValid) {
      if (phoneInput) phoneInput.focus();
      return;
    }
    if (!isAddressValid) {
      if (addressInput) addressInput.focus();
      return;
    }

    const customerName = fullnameInput.value.trim();
    clearCart();

    if (badgeEl) {
      badgeEl.textContent = "0";
      badgeEl.hidden = true;
    }

    if (orderSuccess) {
      orderSuccess.textContent = `Đặt hàng thành công cho ${customerName}! Cảm ơn bạn đã mua sách tại Reading Books.`;
      orderSuccess.hidden = false;
    }
  });
}

renderCheckout();