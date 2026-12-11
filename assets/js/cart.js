"use strict";

const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";
const SHIPPING_FEE = 30000;
const CART_STORAGE_KEY = "reading_books_cart_v1";

const statusEl = document.querySelector("#cart-status");
const emptyEl = document.querySelector("#cart-empty");
const layoutEl = document.querySelector("#cart-layout");
const tbodyEl = document.querySelector("#cart-tbody");
const countEl = document.querySelector("#cart-count");
const subtotalEl = document.querySelector("#cart-subtotal");
const shippingEl = document.querySelector("#cart-shipping");
const totalEl = document.querySelector("#cart-total");
const badgeEl = document.querySelector("#cart-badge");
const checkoutBtn = document.querySelector("#checkout-demo-btn");
const clearBtn = document.querySelector("#clear-cart-btn");
const noticeEl = document.querySelector("#cart-notice");

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(amount) || 0);
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    const defaultPrice =
      typeof API_CONFIG !== "undefined" && API_CONFIG.DEMO_PRICE !== undefined
        ? Number(API_CONFIG.DEMO_PRICE) || 149000
        : 149000;

    return parsed
      .filter((item) => item && item.id)
      .map((item) => ({
        id: String(item.id),
        title: String(item.title || "Chưa có tên sách"),
        image: item.image || FALLBACK_IMAGE,
        price: Number(item.price) > 0 ? Number(item.price) : defaultPrice,
        quantity: Math.max(1, Number(item.quantity) || 1)
      }));
  } catch (_) {
    return [];
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch (_) {
    showNotice("Không thể lưu giỏ hàng. Hãy kiểm tra trình duyệt rồi thử lại.");
    return false;
  }
}

function showNotice(text) {
  if (!noticeEl) return;
  noticeEl.textContent = text;
  noticeEl.hidden = !text;
}

function updateHeaderBadge(totalCount) {
  if (!badgeEl) return;
  badgeEl.textContent = String(totalCount);
  badgeEl.hidden = totalCount <= 0;
}

function changeQuantity(id, delta) {
  const items = getCart();
  const target = items.find((item) => item.id === String(id));
  if (!target) return;

  const nextQty = target.quantity + delta;
  if (nextQty <= 0) {
    saveCart(items.filter((item) => item.id !== String(id)));
  } else {
    target.quantity = nextQty;
    saveCart(items);
  }

  showNotice("");
  renderCart();
}

function removeBook(id) {
  const nextItems = getCart().filter((item) => item.id !== String(id));
  saveCart(nextItems);
  showNotice("");
  renderCart();
}

function createCartRow(item) {
  const tr = document.createElement("tr");

  const bookTd = document.createElement("td");
  const flexBox = document.createElement("div");
  flexBox.className = "d-flex align-items-center gap-3";

  const img = document.createElement("img");
  img.src = item.image || FALLBACK_IMAGE;
  img.alt = item.title;
  img.className = "cart-thumb";
  img.addEventListener(
    "error",
    () => {
      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
    },
    { once: true }
  );

  const info = document.createElement("div");
  const detailLink = document.createElement("a");
  detailLink.href = `product-detail.html?id=${encodeURIComponent(item.id)}`;
  detailLink.className = "fw-semibold text-dark text-decoration-none";
  detailLink.textContent = item.title;
  info.append(detailLink);

  flexBox.append(img, info);
  bookTd.append(flexBox);

  const unitPriceTd = document.createElement("td");
  unitPriceTd.textContent = formatVND(item.price);

  const qtyTd = document.createElement("td");
  qtyTd.className = "text-center";
  const qtyControls = document.createElement("div");
  qtyControls.className = "d-inline-flex align-items-center gap-2";

  const decBtn = document.createElement("button");
  decBtn.type = "button";
  decBtn.className = "btn btn-sm btn-outline-primary";
  decBtn.textContent = "−";
  decBtn.setAttribute("aria-label", `Giảm số lượng ${item.title}`);
  decBtn.addEventListener("click", () => changeQuantity(item.id, -1));

  const qtyText = document.createElement("span");
  qtyText.className = "fw-semibold px-1";
  qtyText.textContent = String(item.quantity);

  const incBtn = document.createElement("button");
  incBtn.type = "button";
  incBtn.className = "btn btn-sm btn-outline-primary";
  incBtn.textContent = "+";
  incBtn.setAttribute("aria-label", `Tăng số lượng ${item.title}`);
  incBtn.addEventListener("click", () => changeQuantity(item.id, 1));

  qtyControls.append(decBtn, qtyText, incBtn);
  qtyTd.append(qtyControls);

  const rowTotalTd = document.createElement("td");
  rowTotalTd.className = "text-end fw-semibold";
  rowTotalTd.textContent = formatVND(item.price * item.quantity);

  const actionTd = document.createElement("td");
  actionTd.className = "text-end";
  const delBtn = document.createElement("button");
  delBtn.type = "button";
  delBtn.className = "btn btn-sm btn-outline-danger";
  delBtn.setAttribute("aria-label", `Xóa ${item.title}`);
  delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
  delBtn.addEventListener("click", () => removeBook(item.id));
  actionTd.append(delBtn);

  tr.append(bookTd, unitPriceTd, qtyTd, rowTotalTd, actionTd);
  return tr;
}

function getOwnerLabel() {
  try {
    const raw = localStorage.getItem("reading_books_session_v1");
    if (!raw) return "Khách (chưa đăng nhập)";
    const s = JSON.parse(raw);
    return (s && (s.username || s.email)) || "Khách (chưa đăng nhập)";
  } catch (_) {
    return "Khách (chưa đăng nhập)";
  }
}

function renderCart() {
  const items = getCart();
  const ownerLabel = getOwnerLabel();

  if (!items.length) {
    updateHeaderBadge(0);
    if (statusEl) {
      statusEl.textContent = `Giỏ hàng của ${ownerLabel} hiện chưa có sách nào.`;
    }
    if (emptyEl) emptyEl.hidden = false;
    if (layoutEl) layoutEl.hidden = true;
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (layoutEl) layoutEl.hidden = false;

  if (tbodyEl) {
    tbodyEl.replaceChildren();
    const frag = document.createDocumentFragment();
    items.forEach((item) => frag.append(createCartRow(item)));
    tbodyEl.append(frag);
  }

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalAmount = subtotal + SHIPPING_FEE;

  updateHeaderBadge(totalCount);
  if (countEl) countEl.textContent = String(totalCount);
  if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
  if (shippingEl) shippingEl.textContent = formatVND(SHIPPING_FEE);
  if (totalEl) totalEl.textContent = formatVND(totalAmount);
  if (statusEl) {
    statusEl.textContent = `Giỏ hàng của ${ownerLabel}: ${items.length} đầu sách (${totalCount} cuốn).`;
  }
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", (event) => {
    const items = getCart();
    if (!items.length) {
      event.preventDefault();
      showNotice("Giỏ hàng đang trống, hãy chọn sách trước khi xác nhận đơn.");
      return;
    }
    event.preventDefault();
    window.location.assign("checkout.html");
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    saveCart([]);
    renderCart();
    showNotice("");
  });
}

document.addEventListener("readingbooks:auth-change", () => {
  showNotice("");
  renderCart();
});

document.addEventListener("readingbooks:logout", () => {
  showNotice("");
  renderCart();
});

window.addEventListener("storage", (event) => {
  if (event.key && event.key.startsWith("reading_books_")) {
    renderCart();
  }
});

renderCart();