"use strict";

const SHIPPING_FEE = 30000;
const CART_STORAGE_KEY = "reading_books_cart_v1";
const ORDERS_STORAGE_KEY = "reading_books_orders_v1";

const statusEl = document.querySelector("#checkout-status");
const alertEl = document.querySelector("#checkout-alert");
const successEl = document.querySelector("#checkout-success");
const orderSummaryTextEl = document.querySelector("#order-summary-text");
const emptyEl = document.querySelector("#checkout-empty");
const layoutEl = document.querySelector("#checkout-layout");
const formEl = document.querySelector("#checkout-form");
const nameInputEl = document.querySelector("#customer-name");
const phoneInputEl = document.querySelector("#customer-phone");
const addressInputEl = document.querySelector("#customer-address");
const paymentSelectEl = document.querySelector("#payment-method");
const placeOrderBtn = document.querySelector("#place-order-btn");
const itemsListEl = document.querySelector("#checkout-items-list");
const subtotalEl = document.querySelector("#checkout-subtotal");
const shippingEl = document.querySelector("#checkout-shipping");
const totalEl = document.querySelector("#checkout-total");
const badgeEl = document.querySelector("#cart-badge");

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
        image: item.image || "assets/images/book-placeholder.svg",
        price: Number(item.price) > 0 ? Number(item.price) : defaultPrice,
        quantity: Math.max(1, Number(item.quantity) || 1)
      }));
  } catch (_) {
    return [];
  }
}

function clearCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
}

function saveOrder(order) {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const orders = Array.isArray(parsed) ? parsed : [];
    orders.unshift(order);
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (_) {
    // Bỏ qua nếu trình duyệt chặn lưu lịch sử đơn demo
  }
}

function showAlert(message) {
  if (!alertEl) return;
  alertEl.textContent = message;
  alertEl.hidden = !message;
}

function updateBadge(totalQty) {
  if (!badgeEl) return;
  badgeEl.textContent = String(totalQty);
  badgeEl.hidden = totalQty <= 0;
}

function renderOrderSummary(items) {
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + SHIPPING_FEE;

  updateBadge(totalQty);

  if (itemsListEl) {
    itemsListEl.replaceChildren();
    const frag = document.createDocumentFragment();

    items.forEach((item) => {
      const row = document.createElement("div");
      row.className = "d-flex justify-content-between align-items-start gap-3 mb-3";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = `${item.title} x ${item.quantity}`;

      const priceStrong = document.createElement("strong");
      priceStrong.textContent = formatVND(item.price * item.quantity);

      row.append(nameSpan, priceStrong);
      frag.append(row);
    });

    itemsListEl.append(frag);
  }

  if (subtotalEl) subtotalEl.textContent = formatVND(subtotal);
  if (shippingEl) shippingEl.textContent = formatVND(SHIPPING_FEE);
  if (totalEl) totalEl.textContent = formatVND(total);
}

function initCheckout() {
  const items = getCart();

  if (!items.length) {
    updateBadge(0);
    if (layoutEl) layoutEl.hidden = true;
    if (emptyEl) emptyEl.hidden = false;
    if (statusEl) statusEl.textContent = "Không có sản phẩm nào trong giỏ hàng để thanh toán.";
    return;
  }

  if (emptyEl) emptyEl.hidden = true;
  if (layoutEl) layoutEl.hidden = false;
  if (statusEl) {
    statusEl.textContent = `Đang thanh toán cho ${items.length} đầu sách trong giỏ hàng.`;
  }

  renderOrderSummary(items);
}

function validateForm() {
  const name = (nameInputEl ? nameInputEl.value : "").trim();
  const phone = (phoneInputEl ? phoneInputEl.value : "").trim();
  const address = (addressInputEl ? addressInputEl.value : "").trim();
  const cleanPhone = phone.replace(/[\s.-]/g, "");
  const wordCount = name ? name.split(/\s+/).filter(Boolean).length : 0;

  if (!name) {
    if (nameInputEl) nameInputEl.focus();
    return { valid: false, message: "Vui lòng nhập họ và tên người nhận." };
  }

  if (wordCount < 6) {
    if (nameInputEl) nameInputEl.focus();
    return { valid: false, message: "Họ và tên phải có ít nhất 6 chữ." };
  }

  if (!/^\d{9,11}$/.test(cleanPhone)) {
    if (phoneInputEl) phoneInputEl.focus();
    return { valid: false, message: "Vui lòng nhập số điện thoại hợp lệ (9–11 chữ số)." };
  }

  if (!address) {
    if (addressInputEl) addressInputEl.focus();
    return { valid: false, message: "Vui lòng nhập địa chỉ nhận hàng." };
  }

  return {
    valid: true,
    data: {
      customerName: name,
      customerPhone: cleanPhone,
      customerAddress: address,
      paymentMethod: paymentSelectEl ? paymentSelectEl.value : "cod"
    }
  };
}

if (formEl) {
  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    showAlert("");

    const items = getCart();
    if (!items.length) {
      showAlert("Giỏ hàng đang trống. Vui lòng chọn sách trước khi đặt hàng.");
      return;
    }

    const check = validateForm();
    if (!check.valid) {
      showAlert(check.message);
      return;
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const total = subtotal + SHIPPING_FEE;
    const orderCode = `RB-${Date.now().toString().slice(-6)}`;
    const paymentLabel =
      check.data.paymentMethod === "transfer"
        ? "Chuyển khoản ngân hàng"
        : "Thanh toán khi nhận hàng (COD)";

    const order = {
      code: orderCode,
      createdAt: new Date().toISOString(),
      customer: check.data,
      items,
      subtotal,
      shippingFee: SHIPPING_FEE,
      total
    };

    saveOrder(order);
    clearCart();
    updateBadge(0);

    if (layoutEl) layoutEl.hidden = true;
    if (emptyEl) emptyEl.hidden = true;
    if (successEl) successEl.hidden = false;
    if (statusEl) statusEl.textContent = `Đã tiếp nhận đơn hàng ${orderCode}.`;
    if (orderSummaryTextEl) {
      orderSummaryTextEl.textContent =
        `Mã đơn: ${orderCode} • Người nhận: ${check.data.customerName} (${check.data.customerPhone}) • ` +
        `Hình thức: ${paymentLabel} • Tổng thanh toán: ${formatVND(total)}.`;
    }

    if (placeOrderBtn) placeOrderBtn.disabled = false;
  });
}

window.addEventListener("storage", (event) => {
  if (event.key === CART_STORAGE_KEY && (!successEl || successEl.hidden)) {
    initCheckout();
  }
});

initCheckout();