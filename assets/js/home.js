"use strict";

const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";
const FEATURED_LIMIT = 3;

const heroImageEl = document.querySelector("#hero-book-image");
const featuredContainerEl = document.querySelector("#featured-books");
const featuredTemplateEl = document.querySelector("#featured-card-template");
const statusEl = document.querySelector("#featured-status");
const retryBtn = document.querySelector("#retry-featured");

let isLoadingFeatured = false;

function formatPriceVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(price) || 0);
}

function applyImageWithFallback(imgEl, src, altText) {
  if (!imgEl) return;
  imgEl.alt = altText || "Bìa sách";
  imgEl.src = src || FALLBACK_IMAGE;
  imgEl.addEventListener(
    "error",
    () => {
      if (imgEl.src !== FALLBACK_IMAGE) {
        imgEl.src = FALLBACK_IMAGE;
      }
    },
    { once: true }
  );
}

function renderHeroBook(books) {
  if (!heroImageEl || !Array.isArray(books) || books.length === 0) return;

  const candidateWithCover =
    books.find((b) => b.image && b.image !== FALLBACK_IMAGE) || books[0];

  applyImageWithFallback(
    heroImageEl,
    candidateWithCover.image,
    candidateWithCover.title
  );
}

function createFeaturedCard(book) {
  const fragment = featuredTemplateEl.content.cloneNode(true);
  const imgEl = fragment.querySelector(".product-image");
  const titleEl = fragment.querySelector(".featured-title");
  const authorEl = fragment.querySelector(".featured-author");
  const yearEl = fragment.querySelector(".featured-year");
  const priceEl = fragment.querySelector(".featured-price");
  const sourceEl = fragment.querySelector(".featured-source");

  applyImageWithFallback(imgEl, book.image, book.title);

  if (titleEl) titleEl.textContent = book.title;
  if (authorEl) authorEl.textContent = book.author;
  if (yearEl) {
    yearEl.textContent = book.year ? `Xuất bản: ${book.year}` : "Năm xuất bản: Không rõ";
  }
  if (priceEl) priceEl.textContent = formatPriceVND(book.price);
  if (sourceEl) {
    sourceEl.href = book.sourceUrl || `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(book.id)}`;
  }

  return fragment;
}

function renderFeaturedBooks(books) {
  if (!featuredContainerEl || !featuredTemplateEl) return;

  featuredContainerEl.replaceChildren();
  const topBooks = books.slice(0, FEATURED_LIMIT);

  if (!topBooks.length) {
    if (statusEl) {
      statusEl.className = "text-secondary mb-2";
      statusEl.textContent = "Hiện chưa có sách nổi bật để hiển thị.";
      statusEl.hidden = false;
    }
    return;
  }

  const domFragment = document.createDocumentFragment();
  topBooks.forEach((book) => {
    domFragment.append(createFeaturedCard(book));
  });
  featuredContainerEl.append(domFragment);

  if (statusEl) statusEl.hidden = true;
}

async function loadFeaturedBooks() {
  if (isLoadingFeatured) return;
  isLoadingFeatured = true;

  if (featuredContainerEl) featuredContainerEl.setAttribute("aria-busy", "true");
  if (retryBtn) retryBtn.hidden = true;
  if (statusEl) {
    statusEl.className = "text-secondary mb-2";
    statusEl.textContent = "Đang tải sách nổi bật từ Open Library...";
    statusEl.hidden = false;
  }

  try {
    const books = await getSyncedBooks();
    renderHeroBook(books);
    renderFeaturedBooks(books);
  } catch (error) {
    if (featuredContainerEl) featuredContainerEl.replaceChildren();
    if (heroImageEl) {
      applyImageWithFallback(heroImageEl, FALLBACK_IMAGE, "Bìa sách");
    }
    if (statusEl) {
      statusEl.className = "alert alert-danger mb-2";
      statusEl.textContent = error && error.message
        ? `${error.message}. Vui lòng thử lại.`
        : "Không thể tải sách từ Open Library. Vui lòng thử lại.";
      statusEl.hidden = false;
    }
    if (retryBtn) retryBtn.hidden = false;
  } finally {
    isLoadingFeatured = false;
    if (featuredContainerEl) featuredContainerEl.setAttribute("aria-busy", "false");
  }
}

if (retryBtn) {
  retryBtn.addEventListener("click", loadFeaturedBooks);
}

loadFeaturedBooks();