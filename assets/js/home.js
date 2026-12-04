"use strict";

const FEATURED_LIMIT = 3;
const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";

const featuredBooksEl = document.querySelector("#featured-books");
const featuredStatusEl = document.querySelector("#featured-status");
const retryFeaturedBtn = document.querySelector("#retry-featured");
const featuredTemplate = document.querySelector("#featured-card-template");

let isLoadingFeatured = false;

function formatPriceVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(price) || 0);
}

function setFeaturedStatus(message, className = "text-secondary mb-2") {
  if (!featuredStatusEl) return;
  featuredStatusEl.className = className;
  featuredStatusEl.textContent = message;
}

function createFeaturedCard(book) {
  if (!featuredTemplate) return null;

  const clone = featuredTemplate.content.cloneNode(true);
  const itemEl = clone.querySelector(".featured-item");
  const imgEl = clone.querySelector("img");
  const titleEl = clone.querySelector(".featured-title");
  const authorEl = clone.querySelector(".featured-author");
  const yearEl = clone.querySelector(".featured-year");
  const priceEl = clone.querySelector(".featured-price");
  const sourceEl = clone.querySelector(".featured-source");

  const titleText = String(book.title || "Chưa có tên sách");
  const authorText = String(book.author || "Chưa rõ tác giả");

  if (itemEl && book.id) {
    itemEl.dataset.id = String(book.id);
  }

  if (imgEl) {
    imgEl.src = book.image || FALLBACK_IMAGE;
    imgEl.alt = `Bìa sách ${titleText}`;
    imgEl.addEventListener("error", () => {
      imgEl.src = FALLBACK_IMAGE;
    }, { once: true });
  }

  if (titleEl) titleEl.textContent = titleText;
  if (authorEl) authorEl.textContent = `Tác giả: ${authorText}`;
  if (yearEl) yearEl.textContent = `Xuất bản lần đầu: ${book.year ?? "Chưa rõ"}`;
  if (priceEl) priceEl.textContent = formatPriceVND(book.price);

  if (sourceEl) {
    const baseUrl = typeof API_CONFIG !== "undefined" && API_CONFIG.BASE_URL
      ? API_CONFIG.BASE_URL
      : "https://openlibrary.org";
    sourceEl.href = `${baseUrl}/works/${encodeURIComponent(String(book.id || ""))}`;
  }

  return clone;
}

function renderFeaturedBooks(syncedBooks) {
  if (!featuredBooksEl) return;

  const topBooks = Array.isArray(syncedBooks) ? syncedBooks.slice(0, FEATURED_LIMIT) : [];
  featuredBooksEl.replaceChildren();

  if (!topBooks.length) {
    setFeaturedStatus("Hiện chưa có sách nổi bật để hiển thị.");
    return;
  }

  topBooks.forEach((book) => {
    const card = createFeaturedCard(book);
    if (card) featuredBooksEl.append(card);
  });

  setFeaturedStatus(`Hiển thị ${topBooks.length} sách nổi bật đồng bộ từ API.`);
}

async function loadFeaturedBooks() {
  if (isLoadingFeatured || !featuredBooksEl) return;

  if (typeof getSyncedBooks !== "function") {
    setFeaturedStatus("Thiếu hàm getSyncedBooks(). Kiểm tra thứ tự nạp api.js trước home.js.", "text-danger mb-2");
    return;
  }

  isLoadingFeatured = true;
  featuredBooksEl.setAttribute("aria-busy", "true");
  if (retryFeaturedBtn) retryFeaturedBtn.hidden = true;
  setFeaturedStatus("Đang tải sách nổi bật...");

  try {
    const syncedBooks = await getSyncedBooks(2);
    renderFeaturedBooks(syncedBooks);
  } catch (error) {
    featuredBooksEl.replaceChildren();
    const msg = error && error.message ? `${error.message} ` : "";
    setFeaturedStatus(`${msg}Không tải được sách nổi bật. Kiểm tra kết nối Internet và thử lại.`, "text-danger mb-2");
    if (retryFeaturedBtn) retryFeaturedBtn.hidden = false;
  } finally {
    isLoadingFeatured = false;
    featuredBooksEl.setAttribute("aria-busy", "false");
  }
}

if (retryFeaturedBtn) {
  retryFeaturedBtn.addEventListener("click", loadFeaturedBooks);
}

loadFeaturedBooks();