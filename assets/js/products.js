"use strict";

const FALLBACK_IMAGE = "assets/images/book-placeholder.svg";
const CART_STORAGE_KEY = "reading_books_cart_v1";

const catalogListEl = document.querySelector("#catalog-list");
const statusEl = document.querySelector("#catalog-status");
const countEl = document.querySelector("#catalog-count");
const retryBtn = document.querySelector("#retry-catalog");
const searchInputEl = document.querySelector("#search-input");
const yearFilterEl = document.querySelector("#year-filter");
const sortSelectEl = document.querySelector("#sort-select");

let allBooks = [];
let isLoadingCatalog = false;

function formatPriceVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND"
  }).format(Number(price) || 0);
}

function getDetailUrl(bookId) {
  return `product-detail.html?id=${encodeURIComponent(bookId)}`;
}

function addToCartFromCatalog(book) {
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
      price: Number(book.price) || 149000,
      quantity: 1
    });
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function createBookCard(book) {
  const detailHref = getDetailUrl(book.id);

  const col = document.createElement("div");
  col.className = "col-sm-6 col-lg-4";

  const card = document.createElement("article");
  card.className = "card product-card h-100";

  const imgWrapper = document.createElement("div");
  imgWrapper.className = "product-img-wrapper";

  const imgLink = document.createElement("a");
  imgLink.href = detailHref;
  imgLink.className = "d-flex align-items-center justify-content-center w-100 h-100";
  imgLink.setAttribute("aria-label", `Xem chi tiết ${book.title}`);

  const img = document.createElement("img");
  img.className = "product-image";
  img.src = book.image || FALLBACK_IMAGE;
  img.alt = book.title;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    img.src = FALLBACK_IMAGE;
  }, { once: true });

  imgLink.append(img);
  imgWrapper.append(imgLink);

  const body = document.createElement("div");
  body.className = "card-body d-flex flex-column";

  const titleLink = document.createElement("a");
  titleLink.href = detailHref;
  titleLink.className = "text-reset";

  const title = document.createElement("h2");
  title.className = "h6 fw-bold book-title mb-1";
  title.textContent = book.title;

  titleLink.append(title);

  const author = document.createElement("p");
  author.className = "small text-secondary book-author mb-1";
  author.textContent = book.author;

  const year = document.createElement("p");
  year.className = "small text-muted book-year mb-2";
  year.textContent = book.year ? `Xuất bản: ${book.year}` : "Năm xuất bản: Không rõ";

  const price = document.createElement("p");
  price.className = "price mt-auto";
  price.textContent = formatPriceVND(book.price);

  const actions = document.createElement("div");
  actions.className = "d-flex flex-wrap gap-2";

  const detailBtn = document.createElement("a");
  detailBtn.className = "btn btn-primary btn-sm flex-grow-1";
  detailBtn.href = detailHref;
  detailBtn.textContent = "Xem chi tiết";

  const addBtn = document.createElement("button");
  addBtn.type = "button";
  addBtn.className = "btn btn-outline-primary btn-sm";
  addBtn.innerHTML = `<i class="fa-solid fa-cart-plus"></i>`;
  addBtn.title = "Thêm vào giỏ hàng";
  addBtn.setAttribute("aria-label", `Thêm ${book.title} vào giỏ hàng`);
  addBtn.addEventListener("click", () => {
    addToCartFromCatalog(book);
    addBtn.textContent = "Đã thêm";
    setTimeout(() => {
      addBtn.innerHTML = `<i class="fa-solid fa-cart-plus"></i>`;
    }, 1000);
  });

  actions.append(detailBtn, addBtn);
  body.append(titleLink, author, year, price, actions);
  card.append(imgWrapper, body);
  col.append(card);

  return col;
}

function getFilteredAndSortedBooks() {
  const keyword = (searchInputEl ? searchInputEl.value : "").trim().toLowerCase();
  const yearRange = yearFilterEl ? yearFilterEl.value : "all";
  const sortMode = sortSelectEl ? sortSelectEl.value : "default";

  const filtered = allBooks.filter((book) => {
    const matchesKeyword =
      !keyword ||
      book.title.toLowerCase().includes(keyword) ||
      book.author.toLowerCase().includes(keyword);

    let matchesYear = true;
    if (yearRange !== "all") {
      if (typeof book.year !== "number") {
        matchesYear = false;
      } else if (yearRange === "1600-1900") {
        matchesYear = book.year >= 1600 && book.year <= 1900;
      } else if (yearRange === "1901-2000") {
        matchesYear = book.year >= 1901 && book.year <= 2000;
      } else if (yearRange === "2001+") {
        matchesYear = book.year >= 2001;
      }
    }

    return matchesKeyword && matchesYear;
  });

  if (sortMode === "title-asc") {
    filtered.sort((a, b) => a.title.localeCompare(b.title, "vi"));
  } else if (sortMode === "title-desc") {
    filtered.sort((a, b) => b.title.localeCompare(a.title, "vi"));
  } else if (sortMode === "year-desc") {
    filtered.sort((a, b) => (b.year ?? -Infinity) - (a.year ?? -Infinity));
  } else if (sortMode === "year-asc") {
    filtered.sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
  }

  return filtered;
}

function renderCatalog() {
  if (!catalogListEl) return;

  const list = getFilteredAndSortedBooks();
  catalogListEl.replaceChildren();

  if (countEl) {
    countEl.textContent = `Hiển thị ${list.length} cuốn sách`;
  }

  if (!list.length) {
    if (statusEl) {
      statusEl.className = "text-secondary mb-3";
      statusEl.textContent = "Không tìm thấy cuốn sách phù hợp với bộ lọc hiện tại.";
      statusEl.hidden = false;
    }
    return;
  }

  if (statusEl) {
    statusEl.hidden = true;
  }

  const fragment = document.createDocumentFragment();
  list.forEach((book) => fragment.append(createBookCard(book)));
  catalogListEl.append(fragment);
}

async function loadCatalog() {
  if (isLoadingCatalog) return;
  isLoadingCatalog = true;

  if (catalogListEl) catalogListEl.setAttribute("aria-busy", "true");
  if (retryBtn) retryBtn.hidden = true;
  if (statusEl) {
    statusEl.className = "text-secondary mb-3";
    statusEl.textContent = "Đang tải danh sách sách từ Open Library...";
    statusEl.hidden = false;
  }

  try {
    allBooks = await getSyncedBooks();
    renderCatalog();
  } catch (error) {
    if (catalogListEl) catalogListEl.replaceChildren();
    if (countEl) countEl.textContent = "Hiển thị 0 cuốn sách";
    if (statusEl) {
      statusEl.className = "alert alert-danger mb-3";
      statusEl.textContent = error && error.message
        ? `${error.message}. Vui lòng thử lại.`
        : "Không thể tải danh sách sách. Vui lòng thử lại.";
      statusEl.hidden = false;
    }
    if (retryBtn) retryBtn.hidden = false;
  } finally {
    isLoadingCatalog = false;
    if (catalogListEl) catalogListEl.setAttribute("aria-busy", "false");
  }
}

if (searchInputEl) searchInputEl.addEventListener("input", renderCatalog);
if (yearFilterEl) yearFilterEl.addEventListener("change", renderCatalog);
if (sortSelectEl) sortSelectEl.addEventListener("change", renderCatalog);
if (retryBtn) retryBtn.addEventListener("click", loadCatalog);

loadCatalog();