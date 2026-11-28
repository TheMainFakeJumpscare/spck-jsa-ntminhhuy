"use strict";

// BƯỚC 2: Chuẩn hóa object của API về cấu trúc gọn, dùng chung cho UI.
function normalizeBook(work) {
  return {
    id: work.key.split("/").pop(),
    title: work.title,
    author: (work.authors || []).map(author => author.name).join(", ") || "Đang cập nhật",
    year: work.first_publish_year || "Đang cập nhật",
    // default=false giúp ảnh không có trả 404 để sự kiện error dùng placeholder.
    image: work.cover_id ? `${API_CONFIG.COVER_BASE_URL}/${work.cover_id}-M.jpg?default=false` : "assets/images/book-placeholder.svg",
    price: API_CONFIG.DEMO_PRICE,
  };
}

async function fetchBooks() {
  const url = `${API_CONFIG.BASE_URL}/subjects/${API_CONFIG.SUBJECT}.json?limit=${API_CONFIG.LIMIT}`;
  const response = await fetch(url);
  // HTTP 404/500 không tự ném lỗi, cần kiểm tra response.ok.
  if (!response.ok) throw new Error(`Không tải được sách (HTTP ${response.status}).`);
  const data = await response.json();
  // API trả object chứa works, không phải mảng trực tiếp. Tránh lỗi data.map().
  if (!Array.isArray(data.works)) throw new Error("API trả dữ liệu không đúng cấu trúc works.");
  return data.works
    .filter(work => /^\/works\/OL\d+W$/.test(work.key) && work.title)
    .map(normalizeBook);
}

// TODO HS 01: Tự viết fetchBookById(id) cho GET /works/{id}.json.
// Endpoint chi tiết trả một object. Trường description có thể là chuỗi hoặc { value }.
// Không giả định response chi tiết giống bản ghi của Subjects API.
