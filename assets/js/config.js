"use strict";

// BƯỚC 1: Cấu hình API tại một nơi. GET Open Library không cần API key.
// Tài liệu: https://openlibrary.org/dev/docs/api/subjects
const API_CONFIG = {
  BASE_URL: "https://openlibrary.org",
  SUBJECT: "fiction",
  LIMIT: 18,
  // Open Library không có giá bán. Đây chỉ là giá minh họa cho shop học tập.
  DEMO_PRICE: 119000,
  COVER_BASE_URL: "https://covers.openlibrary.org/b/id",
};

// TODO HS: Thử đổi SUBJECT sang "science" hoặc "history" rồi tải lại trang.
