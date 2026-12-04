"use strict";

const BOOK_FALLBACK_IMAGE = "assets/images/book-placeholder.svg";
const HISTORICAL_EXTRA_COUNT = 2;
const HISTORICAL_YEAR_MIN = 1600;
const HISTORICAL_YEAR_MAX = 1900;

function extractWorkId(key) {
  if (!key || typeof key !== "string") return "";
  const cleaned = key.trim().replace(/^\/+|\/+$/g, "");
  const parts = cleaned.split("/");
  return parts[parts.length - 1] || cleaned;
}

function buildCoverUrl(coverId) {
  if (!coverId) return BOOK_FALLBACK_IMAGE;
  return `${API_CONFIG.COVER_BASE_URL}/${encodeURIComponent(coverId)}-M.jpg?default=false`;
}

function normalizeBook(work) {
  const id = extractWorkId(work.key || work.id || "");
  const title = (work.title || "Chưa có tên sách").trim();
  const authors = Array.isArray(work.authors) && work.authors.length > 0
    ? work.authors.map((a) => (a && a.name ? a.name.trim() : "")).filter(Boolean).join(", ")
    : "Tác giả chưa cập nhật";
  const year = Number.isInteger(work.first_publish_year)
    ? work.first_publish_year
    : null;

  return {
    id,
    title,
    author: authors,
    year,
    image: buildCoverUrl(work.cover_id),
    price: API_CONFIG.DEMO_PRICE,
    sourceUrl: id ? `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(id)}` : API_CONFIG.BASE_URL
  };
}

async function fetchSubjectWorks(limit) {
  const safeLimit = Number.isInteger(limit) && limit > 0 ? limit : API_CONFIG.LIMIT;
  const endpoint = `${API_CONFIG.BASE_URL}/subjects/${encodeURIComponent(API_CONFIG.SUBJECT)}.json?limit=${safeLimit}`;

  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Lỗi tải danh sách sách (HTTP ${response.status})`);
  }

  const data = await response.json();
  return Array.isArray(data.works) ? data.works : [];
}

async function fetchBooks(limit = API_CONFIG.LIMIT) {
  const works = await fetchSubjectWorks(limit);
  return works.map(normalizeBook).filter((book) => Boolean(book.id));
}

async function getSyncedBooks() {
  const baseWorks = await fetchSubjectWorks(API_CONFIG.LIMIT);
  const books = [];
  const seenIds = new Set();

  for (const work of baseWorks) {
    const book = normalizeBook(work);
    if (!book.id || seenIds.has(book.id)) continue;
    seenIds.add(book.id);
    books.push(book);
  }

  const expandedLimit = Math.max(API_CONFIG.LIMIT * 4, 72);
  const candidateWorks = await fetchSubjectWorks(expandedLimit);

  for (const work of candidateWorks) {
    if (books.length >= baseWorks.length + HISTORICAL_EXTRA_COUNT) break;
    const book = normalizeBook(work);
    if (!book.id || seenIds.has(book.id)) continue;
    if (
      typeof book.year === "number" &&
      book.year >= HISTORICAL_YEAR_MIN &&
      book.year <= HISTORICAL_YEAR_MAX
    ) {
      seenIds.add(book.id);
      books.push(book);
    }
  }

  return books;
}

function extractDescriptionText(rawDescription) {
  if (!rawDescription) {
    return "Chưa có mô tả chi tiết cho cuốn sách này trên Open Library.";
  }
  if (typeof rawDescription === "string") {
    return rawDescription.trim() || "Chưa có mô tả chi tiết cho cuốn sách này trên Open Library.";
  }
  if (typeof rawDescription === "object" && typeof rawDescription.value === "string") {
    return rawDescription.value.trim() || "Chưa có mô tả chi tiết cho cuốn sách này trên Open Library.";
  }
  return "Chưa có mô tả chi tiết cho cuốn sách này trên Open Library.";
}

async function fetchBookById(id) {
  const cleanId = extractWorkId(id);
  if (!cleanId) {
    throw new Error("Mã sách không hợp lệ.");
  }

  const endpoint = `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(cleanId)}.json`;
  const response = await fetch(endpoint);
  if (!response.ok) {
    throw new Error(`Không tìm thấy chi tiết sách (HTTP ${response.status})`);
  }

  const data = await response.json();
  const coverId = Array.isArray(data.covers) && data.covers.length > 0 ? data.covers[0] : null;
  const subjects = Array.isArray(data.subjects)
    ? data.subjects.filter((s) => typeof s === "string" && s.trim()).slice(0, 6)
    : [];

  return {
    id: cleanId,
    title: (data.title || "Chưa có tên sách").trim(),
    image: buildCoverUrl(coverId),
    price: API_CONFIG.DEMO_PRICE,
    subjects,
    description: extractDescriptionText(data.description),
    sourceUrl: `${API_CONFIG.BASE_URL}/works/${encodeURIComponent(cleanId)}`
  };
}