"use strict";

const CART_KEYS = ["reading_books_cart_v1", "reading_books_cart"];
const FALLBACK_IMG = "assets/images/book-placeholder.svg";
const SHIPPING_FEE = 149000;
const CHECKOUT_PAGE = "checkout.html";

const summaryTextEl = document.querySelector("#cart-summary-text");
const emptyStateEl = document.querySelector("#cart-empty-state");
const filledStateEl = document.querySelector("#cart-filled-state");
const itemsListEl = document.querySelector("#cart-items-list");
const subtotalEl = document.querySelector("#cart-subtotal");
const shippingEl = document.querySelector("#cart-shipping");
const totalEl = document.querySelector("#cart-total");
const badgeEl = document.querySelector("#cart-badge");
const clearBtn = document.querySelector("#clear-cart-btn");
const checkoutBtn = document.querySelector("#checkout-btn");

function formatVND(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(amount) || 0);
}

function resolveCartKey() {
  for (const key of CART_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return key;
    } catch (_) {
      // Bỏ qua lỗi truy cập storage
    }
  }
  return CART_KEYS[0];
}

function readCart() {
  const key = resolveCartKey();
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item, idx) => ({
      id: String(item.id ?? idx + 1),
      title: String(item.title || "Sách chưa có tên"),
      image: String(item.image || FALLBACK_IMG),
      price: Number(item.price) || SHIPPING_FEE,
      quantity: Math.max(1, parseInt(item.quantity, 10) || 1)
    }));
  } catch (_) {
    return [];
  }
}

function writeCart(cart) {
  const key = resolveCartKey();
  try {
    localStorage.setItem(key, JSON.stringify(cart));
  } catch (_) {
    // Bỏ qua lỗi lưu storage
  }
}

function updateQuantity(id, nextQty) {
  const cart = readCart();
  if (nextQty <= 0) {
    const filtered = cart.filter((item) => item.id !== String(id));
    writeCart(filtered);
  } else {
    const updated = cart.map((item) =>
      item.id === String(id) ? { ...item, quantity: nextQty } : item
    );
    writeCart(updated);
  }
  renderCart();
}

function removeItem(id) {
  const cart = readCart().filter((item) => item.id !== String(id));
  writeCart(cart);
  renderCart();
}

function renderCart() {
  const cart = readCart();
  const distinctCount = cart.length;
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = distinctCount > 0 ? SHIPPING_FEE : 0;
  const grandTotal = subtotal + shipping;

  if (summaryTextEl) {
    summaryTextEl.textContent =
      `Giỏ hàng của Khách (chưa đăng nhập): ${distinctCount} đầu sách (${totalQty} cuốn).`;
  }

  if (badgeEl) {
    badgeEl.textContent = String(totalQty);
    badgeEl.hidden = totalQty <= 0;
  }

  if (checkoutBtn) {
    checkoutBtn.disabled = distinctCount === 0;
  }

  if (distinctCount === 0) {
    if (emptyStateEl) emptyStateEl.hidden = false;
    if (filledStateEl) filledStateEl.hidden = true;
    return;
  }

  if (emptyStateEl) emptyStateEl.hidden = true;
  if (filledStateEl) filledStateEl.hidden = false;

  if (itemsListEl) {
    itemsListEl.textContent = "";

    cart.forEach((item) => {
      const row = document.createElement("div");
      row.className =
        "d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 border-bottom pb-3";

      const leftGroup = document.createElement("div");
      leftGroup.className = "d-flex align-items-center gap-3";

      const img = document.createElement("img");
      img.src = item.image || FALLBACK_IMG;
      img.alt = item.title;
      img.style.width = "64px";
      img.style.height = "88px";
      img.style.objectFit = "cover";
      img.className = "rounded border";
      img.addEventListener(
        "error",
        () => {
          if (img.src !== FALLBACK_IMG) {
            img.src = FALLBACK_IMG;
          }
        },
        { once: true }
      );

      const info = document.createElement("div");
      const titleLink = document.createElement("a");
      titleLink.href = `product-detail.html?id=${encodeURIComponent(item.id)}`;
      titleLink.className = "fw-semibold text-decoration-none d-block";
      titleLink.textContent = item.title;

      const unitPrice = document.createElement("div");
      unitPrice.className = "small text-secondary";
      unitPrice.textContent = `Đơn giá: ${formatVND(item.price)}`;

      info.appendChild(titleLink);
      info.appendChild(unitPrice);
      leftGroup.appendChild(img);
      leftGroup.appendChild(info);

      const rightGroup = document.createElement("div");
      rightGroup.className = "d-flex align-items-center gap-2";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "btn btn-sm btn-outline-secondary";
      decBtn.textContent = "-";
      decBtn.setAttribute("aria-label", `Giảm số lượng ${item.title}`);
      decBtn.addEventListener("click", () => updateQuantity(item.id, item.quantity - 1));

      const qtySpan = document.createElement("span");
      qtySpan.className = "px-2 fw-semibold";
      qtySpan.textContent = String(item.quantity);

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "btn btn-sm btn-outline-secondary";
      incBtn.textContent = "+";
      incBtn.setAttribute("aria-label", `Tăng số lượng ${item.title}`);
      incBtn.addEventListener("click", () => updateQuantity(item.id, item.quantity + 1));

      const lineTotal = document.createElement("span");
      lineTotal.className = "fw-semibold ms-2 text-end";
      lineTotal.style.minWidth = "96px";
      lineTotal.textContent = formatVND(item.price * item.quantity);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-sm btn-outline-danger ms-1";
      removeBtn.setAttribute("aria-label", `Xóa ${item.title}`);
      const trashIcon = document.createElement("i");
      trashIcon.className = "fa-solid fa-xmark";
      removeBtn.appendChild(trashIcon);
      removeBtn.addEventListener("click", () => removeItem(item.id));

      rightGroup.appendChild(decBtn);
      rightGroup.appendChild(qtySpan);
      rightGroup.appendChild(incBtn);
      rightGroup.appendChild(lineTotal);
      rightGroup.appendChild(removeBtn);

      row.appendChild(leftGroup);
      row.appendChild(rightGroup);
      itemsListEl.appendChild(row);
    });
  }

  if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
  if (shippingEl) shippingEl.textContent = formatVND(shipping);
  if (totalEl) totalEl.textContent = formatVND(grandTotal);
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    writeCart([]);
    renderCart();
  });
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    const cart = readCart();
    if (cart.length === 0) return;
    window.location.href = CHECKOUT_PAGE;
  });
}

renderCart();