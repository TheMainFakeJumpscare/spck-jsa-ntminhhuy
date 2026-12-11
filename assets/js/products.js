"use strict";

const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";

const searchInputEl = document.querySelector("#book-search");
const yearFilterEl = document.querySelector("#book-year-filter");
const sortSelectEl = document.querySelector("#book-sort");
const statusEl = document.querySelector("#book-status");
const retryBtn = document.querySelector("#retry-books");
const bookListEl = document.querySelector("#book-list");
const cardTemplateEl = document.querySelector("#book-card-template");

let allBooks = [];
let isLoadingBooks = false;

function formatPriceVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(price) || 0);
}

function getDetailUrl(bookId) {
  const cleanId = String(bookId ?? "").trim();
  if (!cleanId) return "product-detail.html";
  return `product-detail.html?id=${encodeURIComponent(cleanId)}`;
}

function setControlsDisabled(disabled) {
  if (searchInputEl) searchInputEl.disabled = disabled;
  if (yearFilterEl) yearFilterEl.disabled = disabled;
  if (sortSelectEl) sortSelectEl.disabled = disabled;
}

function matchesYearRange(year, filterValue) {
  if (!filterValue || filterValue === "all") return true;
  if (typeof year !== "number" || Number.isNaN(year)) return false;

  const parts = filterValue.split("-");
  if (parts.length !== 2) return true;

  const min = Number(parts[0]);
  const max = Number(parts[1]);
  if (Number.isNaN(min) || Number.isNaN(max)) return true;

  return year >= min && year <= max;
}

function getFilteredAndSortedBooks() {
  const keyword = (searchInputEl ? searchInputEl.value : "").trim().toLowerCase();
  const yearFilter = yearFilterEl ? yearFilterEl.value : "all";
  const sortMode = sortSelectEl ? sortSelectEl.value : "default";

  const filtered = allBooks.filter((book) => {
    const titleText = (book.title || "").toLowerCase();
    const authorText = (book.author || "").toLowerCase();
    const matchesSearch = !keyword || titleText.includes(keyword) || authorText.includes(keyword);
    const matchesYear = matchesYearRange(book.year, yearFilter);
    return matchesSearch && matchesYear;
  });

  if (sortMode === "title-asc") {
    filtered.sort((a, b) => (a.title || "").localeCompare(b.title || "", "vi"));
  } else if (sortMode === "title-desc") {
    filtered.sort((a, b) => (b.title || "").localeCompare(a.title || "", "vi"));
  } else if (sortMode === "year-asc") {
    filtered.sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
  } else if (sortMode === "year-desc") {
    filtered.sort((a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity));
  }

  return filtered;
}

function createBookCard(book) {
  const fragment = cardTemplateEl.content.cloneNode(true);
  const imgEl = fragment.querySelector(".product-image");
  const badgeEl = fragment.querySelector(".book-extra-badge");
  const titleEl = fragment.querySelector(".book-title");
  const authorEl = fragment.querySelector(".book-author");
  const yearEl = fragment.querySelector(".book-year");
  const priceEl = fragment.querySelector(".book-price");
  const detailLinkEl = fragment.querySelector(".book-detail");
  const sourceLinkEl = fragment.querySelector(".book-source");

  const detailHref = getDetailUrl(book.id);
  const baseUrl = typeof API_CONFIG !== "undefined" && API_CONFIG.BASE_URL
    ? API_CONFIG.BASE_URL
    : "https://openlibrary.org";
  const demoPrice = typeof API_CONFIG !== "undefined" && API_CONFIG.DEMO_PRICE !== undefined
    ? API_CONFIG.DEMO_PRICE
    : 149000;

  if (imgEl) {
    imgEl.src = book.image || FALLBACK_IMAGE;
    imgEl.alt = book.title || "Bìa sách";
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

  if (badgeEl) {
    badgeEl.hidden = !Boolean(book.isExtraHistorical);
  }

  if (titleEl) {
    titleEl.textContent = book.title || "Chưa có tên sách";
  }

  if (authorEl) {
    authorEl.textContent = book.author || "Tác giả chưa cập nhật";
  }

  if (yearEl) {
    yearEl.textContent = typeof book.year === "number"
      ? `Năm xuất bản: ${book.year}`
      : "Năm xuất bản: Không rõ";
  }

  if (priceEl) {
    priceEl.textContent = formatPriceVND(book.price ?? demoPrice);
  }

  if (detailLinkEl) {
    detailLinkEl.href = detailHref;
    detailLinkEl.setAttribute("aria-label", `Xem chi tiết ${book.title || "sách"}`);
  } else if (sourceLinkEl && sourceLinkEl.parentNode) {
    const fallbackDetailLink = document.createElement("a");
    fallbackDetailLink.className = "book-detail btn btn-primary mb-2";
    fallbackDetailLink.href = detailHref;
    fallbackDetailLink.textContent = "Xem chi tiết";
    fallbackDetailLink.setAttribute("aria-label", `Xem chi tiết ${book.title || "sách"}`);
    sourceLinkEl.parentNode.insertBefore(fallbackDetailLink, sourceLinkEl);
  }

  if (sourceLinkEl) {
    sourceLinkEl.href = book.sourceUrl || `${baseUrl}/works/${encodeURIComponent(book.id || "")}`;
  }

  return fragment;
}

function renderBooks() {
  if (!bookListEl || !cardTemplateEl) return;

  const list = getFilteredAndSortedBooks();
  bookListEl.replaceChildren();

  if (!list.length) {
    if (statusEl) {
      statusEl.className = "text-secondary mb-3";
      statusEl.textContent = "Không tìm thấy sách phù hợp.";
      statusEl.hidden = false;
    }
    return;
  }

  if (statusEl) {
    statusEl.className = "text-secondary mb-3";
    statusEl.textContent = `Hiển thị ${list.length} cuốn sách.`;
    statusEl.hidden = false;
  }

  const domFragment = document.createDocumentFragment();
  list.forEach((book) => {
    domFragment.append(createBookCard(book));
  });
  bookListEl.append(domFragment);
}

async function loadBooks() {
  if (isLoadingBooks) return;
  isLoadingBooks = true;

  setControlsDisabled(true);
  if (bookListEl) bookListEl.setAttribute("aria-busy", "true");
  if (retryBtn) retryBtn.hidden = true;
  if (statusEl) {
    statusEl.className = "text-secondary mb-3";
    statusEl.textContent = "Đang tải danh sách sách từ Open Library...";
    statusEl.hidden = false;
  }

  try {
    allBooks = await getSyncedBooks();
    setControlsDisabled(false);
    renderBooks();
  } catch (error) {
    if (bookListEl) bookListEl.replaceChildren();
    if (statusEl) {
      statusEl.className = "alert alert-danger mb-3";
      statusEl.textContent = error && error.message
        ? `${error.message}. Vui lòng thử lại.`
        : "Không tải được danh sách sách. Vui lòng thử lại.";
      statusEl.hidden = false;
    }
    if (retryBtn) retryBtn.hidden = false;
  } finally {
    isLoadingBooks = false;
    if (bookListEl) bookListEl.setAttribute("aria-busy", "false");
  }
}

if (searchInputEl) searchInputEl.addEventListener("input", renderBooks);
if (yearFilterEl) yearFilterEl.addEventListener("change", renderBooks);
if (sortSelectEl) sortSelectEl.addEventListener("change", renderBooks);
if (retryBtn) retryBtn.addEventListener("click", loadBooks);

loadBooks();