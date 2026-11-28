"use strict";

// BƯỚC 3: File này chỉ nạp trên products.html, sau config.js và api.js.
const bookList = document.querySelector("#book-list");
const bookSearch = document.querySelector("#book-search");
const bookStatus = document.querySelector("#book-status");
const retryButton = document.querySelector("#retry-books");
let books = [];
let isLoading = false;

function formatPrice(price) {
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(price);
}

// BƯỚC 4: Một object -> một card; sao chép template HTML rồi điền dữ liệu.
function createBookCard(book) {
  const card = document.querySelector("#book-card-template").content.cloneNode(true);
  const image = card.querySelector("img");
  image.src = book.image;
  image.alt = `Bìa sách ${book.title}`;
  image.addEventListener("error", () => { image.src = "assets/images/book-placeholder.svg"; }, { once: true });
  // textContent hiển thị dữ liệu ngoài dưới dạng chữ, không diễn giải thành HTML.
  card.querySelector(".book-title").textContent = book.title;
  card.querySelector(".book-author").textContent = `Tác giả: ${book.author}`;
  card.querySelector(".book-year").textContent = `Xuất bản lần đầu: ${book.year}`;
  card.querySelector(".book-price").textContent = formatPrice(book.price);
  card.querySelector(".book-source").href = `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(book.id)}`;
  card.querySelector(".book-item").dataset.id = book.id;
  // TODO HS 02: Thêm link nội bộ product-detail.html?id=... khi đã làm chi tiết API.
  // Không nối sách API sang trang chi tiết tĩnh của một cuốn sách khác.
  return card;
}

// BƯỚC 5: Lọc mảng đã fetch, không gọi API theo từng lần gõ phím.
function renderBooks() {
  const keyword = bookSearch.value.trim().toLowerCase();
  const result = books.filter(book => `${book.title} ${book.author}`.toLowerCase().includes(keyword));
  bookList.replaceChildren();
  result.forEach(book => bookList.append(createBookCard(book)));
  bookStatus.className = "text-secondary mb-3";
  bookStatus.textContent = result.length ? `Hiển thị ${result.length} cuốn sách` : "Không tìm thấy sách phù hợp.";
  // TODO HS 03: Thêm sắp xếp tên A-Z, sau đó thử lọc năm xuất bản.
}

// BƯỚC 6: Quản lý tải dữ liệu, thành công, lỗi và nút Thử lại.
async function loadBooks() {
  if (isLoading) return;
  isLoading = true;
  bookSearch.disabled = true;
  retryButton.hidden = true;
  bookList.setAttribute("aria-busy", "true");
  bookStatus.className = "text-secondary mb-3";
  bookStatus.textContent = "Đang tải sách từ Open Library...";
  try {
    books = await fetchBooks();
    renderBooks();
    bookSearch.disabled = false;
  } catch (error) {
    bookList.replaceChildren();
    bookStatus.className = "alert alert-danger";
    bookStatus.textContent = `${error.message} Kiểm tra kết nối Internet và thử lại.`;
    retryButton.hidden = false;
  } finally {
    isLoading = false;
    bookList.setAttribute("aria-busy", "false");
  }
}

bookSearch.addEventListener("input", renderBooks);
retryButton.addEventListener("click", loadBooks);
loadBooks();

// TODO HS 04: Dùng lại fetchBooks() để render sách nổi bật ở index.html.
// TODO HS 05: Tạo giỏ localStorage theo id + quantity và validate checkout.
