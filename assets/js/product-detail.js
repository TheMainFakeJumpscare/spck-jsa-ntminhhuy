"use strict";

const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";
const CART_STORAGE_KEY = "reading_books_cart_v1";

const breadcrumbTitleEl = document.querySelector("#breadcrumb-title");
const statusEl = document.querySelector("#detail-status");
const retryBtn = document.querySelector("#retry-detail");
const contentEl = document.querySelector("#book-detail-content");
const imageEl = document.querySelector("#detail-image");
const badgeEl = document.querySelector("#detail-badge");
const titleEl = document.querySelector("#detail-title");
const priceEl = document.querySelector("#detail-price");
const descriptionEl = document.querySelector("#detail-description");
const sourceLinkEl = document.querySelector("#detail-source-link");
const addToCartBtn = document.querySelector("#add-to-cart-btn");
const goToCartBtn = document.querySelector("#go-to-cart-btn");
const cartBadgeEl = document.querySelector("#cart-badge");
const cartFeedbackEl = document.querySelector("#cart-feedback");

let currentBook = null;
let isLoadingDetail = false;

function formatPriceVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(price) || 0);
}

function getBookIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return (params.get("id") || "").trim();
}

function readCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeCartToStorage(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function updateCartBadge() {
  const cart = readCartFromStorage();
  const totalQty = cart.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  if (cartBadgeEl) {
    cartBadgeEl.textContent = String(totalQty);
    cartBadgeEl.hidden = totalQty <= 0;
  }

  if (goToCartBtn) {
    goToCartBtn.innerHTML = totalQty > 0
      ? `<i class="fa-solid fa-cart-shopping me-2"></i>Giỏ hàng (${totalQty})`
      : `<i class="fa-solid fa-cart-shopping me-2"></i>Giỏ hàng`;
  }
}

function setDetailStatus(message, className = "text-secondary mb-3") {
  if (!statusEl) return;
  statusEl.className = className;
  statusEl.textContent = message;
  statusEl.hidden = false;
}

function addBookToCart(book) {
  if (!book || !book.id) return false;

  const defaultPrice =
    typeof API_CONFIG !== "undefined" && API_CONFIG.DEMO_PRICE !== undefined
      ? Number(API_CONFIG.DEMO_PRICE) || 149000
      : 149000;

  const cart = readCartFromStorage();
  const existing = cart.find((item) => String(item.id) === String(book.id));

  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + 1;
  } else {
    cart.push({
      id: String(book.id),
      title: book.title || "Chưa có tên sách",
      image: book.image || FALLBACK_IMAGE,
      price: Number(book.price) || defaultPrice,
      quantity: 1
    });
  }

<<<<<<< Updated upstream
  writeCartToStorage(cart);
  updateCartBadge();

  if (cartFeedbackEl) {
    cartFeedbackEl.innerHTML =
      `Đã thêm "<strong>${book.title || "sách"}</strong>" vào giỏ hàng. ` +
      `<a href="cart.html" class="text-decoration-underline ms-1">Xem giỏ hàng →</a>`;
=======
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (_) {
    if (cartFeedbackEl) {
      cartFeedbackEl.className = "small text-danger fw-semibold mt-2 mb-0";
      cartFeedbackEl.textContent = "Không thể lưu giỏ hàng. Hãy kiểm tra trình duyệt rồi thử lại.";
      cartFeedbackEl.hidden = false;
    }
    return false;
  }

  if (cartFeedbackEl) {
    cartFeedbackEl.className = "small text-success fw-semibold mt-2 mb-0";
    cartFeedbackEl.textContent = `Đã thêm "${book.title}" vào giỏ hàng.`;
>>>>>>> Stashed changes
    cartFeedbackEl.hidden = false;
  }
  return true;
}

function renderBookDetail(book) {
  currentBook = book;
  const defaultPrice =
    typeof API_CONFIG !== "undefined" && API_CONFIG.DEMO_PRICE !== undefined
      ? API_CONFIG.DEMO_PRICE
      : 149000;
  const baseUrl =
    typeof API_CONFIG !== "undefined" && API_CONFIG.BASE_URL
      ? API_CONFIG.BASE_URL
      : "https://openlibrary.org";

  document.title = `${book.title} | Reading Books`;

  if (breadcrumbTitleEl) {
    breadcrumbTitleEl.textContent = book.title;
  }

  if (badgeEl) {
    badgeEl.textContent =
      Array.isArray(book.subjects) && book.subjects.length > 0
        ? book.subjects[0]
        : "Sách Open Library";
  }

  if (titleEl) {
    titleEl.textContent = book.title;
  }

  if (priceEl) {
    priceEl.textContent = formatPriceVND(book.price ?? defaultPrice);
  }

  if (descriptionEl) {
    descriptionEl.textContent = book.description || "Chưa có mô tả chi tiết cho cuốn sách này.";
  }

  if (imageEl) {
    imageEl.src = book.image || FALLBACK_IMAGE;
    imageEl.alt = book.title || "Bìa sách";
    imageEl.addEventListener(
      "error",
      () => {
        if (imageEl.src !== FALLBACK_IMAGE) {
          imageEl.src = FALLBACK_IMAGE;
        }
      },
      { once: true }
    );
  }

  if (sourceLinkEl) {
    sourceLinkEl.href = book.sourceUrl || `${baseUrl}/works/${encodeURIComponent(book.id)}`;
  }

  if (cartFeedbackEl) {
    cartFeedbackEl.hidden = true;
    cartFeedbackEl.textContent = "";
  }

  if (statusEl) statusEl.hidden = true;
  if (contentEl) contentEl.hidden = false;
}

async function loadBookDetail() {
  if (isLoadingDetail) return;

  const bookId = getBookIdFromUrl();
  if (!bookId) {
    if (contentEl) contentEl.hidden = true;
    if (retryBtn) retryBtn.hidden = true;
    setDetailStatus(
      "Thiếu mã sách trên đường dẫn (?id=...). Hãy chọn sách từ trang Sản phẩm.",
      "alert alert-warning"
    );
    return;
  }

  if (typeof fetchBookById !== "function") {
    setDetailStatus(
      "Thiếu hàm fetchBookById(). Kiểm tra thứ tự nạp api.js trước product-detail.js.",
      "alert alert-danger"
    );
    return;
  }

  isLoadingDetail = true;
  if (contentEl) {
    contentEl.hidden = true;
    contentEl.setAttribute("aria-busy", "true");
  }
  if (retryBtn) retryBtn.hidden = true;
  setDetailStatus("Đang tải chi tiết sách từ Open Library...");

  try {
    const book = await fetchBookById(bookId);
    renderBookDetail(book);
  } catch (error) {
    if (contentEl) contentEl.hidden = true;
    const msg = error && error.message ? error.message : "Không tải được chi tiết sách.";
    setDetailStatus(
      `${msg} Kiểm tra kết nối Internet hoặc mã sách rồi thử lại.`,
      "alert alert-danger"
    );
    if (retryBtn) retryBtn.hidden = false;
  } finally {
    isLoadingDetail = false;
    if (contentEl) contentEl.setAttribute("aria-busy", "false");
  }
}

if (addToCartBtn) {
  addToCartBtn.addEventListener("click", () => {
    if (addBookToCart(currentBook)) {
      window.location.assign("cart.html");
    }
  });
}

if (retryBtn) {
  retryBtn.addEventListener("click", loadBookDetail);
}

updateCartBadge();
loadBookDetail();