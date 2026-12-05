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

function setDetailStatus(message, className = "text-secondary mb-3") {
  if (!statusEl) return;
  statusEl.className = className;
  statusEl.textContent = message;
  statusEl.hidden = false;
}

function addBookToCart(book) {
  if (!book || !book.id) return;

  let cart = [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) cart = parsed;
  } catch (_) {
    cart = [];
  }

  const existing = cart.find((item) => String(item.id) === String(book.id));
  if (existing) {
    existing.quantity = (Number(existing.quantity) || 1) + 1;
  } else {
    cart.push({
      id: String(book.id),
      title: book.title,
      image: book.image || FALLBACK_IMAGE,
      price: Number(book.price) || Number(API_CONFIG.DEMO_PRICE) || 149000,
      quantity: 1
    });
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  if (cartFeedbackEl) {
    cartFeedbackEl.textContent = `Đã thêm "${book.title}" vào giỏ hàng.`;
    cartFeedbackEl.hidden = false;
  }
}

function renderBookDetail(book) {
  currentBook = book;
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
    priceEl.textContent = formatPriceVND(book.price ?? API_CONFIG.DEMO_PRICE ?? 149000);
  }

  if (descriptionEl) {
    descriptionEl.textContent = book.description;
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
    sourceLinkEl.href =
      book.sourceUrl || `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(book.id)}`;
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
    addBookToCart(currentBook);
  });
}

if (retryBtn) {
  retryBtn.addEventListener("click", loadBookDetail);
}

loadBookDetail();