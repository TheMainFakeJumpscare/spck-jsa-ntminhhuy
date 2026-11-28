# Reading Books — Hướng dẫn bắt đầu với API

## 1. Phạm vi

Đã làm mẫu **một trang `products.html`**: fetch sách từ Open Library, render card, tìm tên/tác giả, loading/lỗi/thử lại. Các trang khác giữ nguyên phần nghiệp vụ để học sinh tự nối tiếp. Không phải bản shop hoàn thiện.

Chạy bằng Live Server trong VS Code, mở `products.html`, giữ Internet. Không cần cài thư viện/backend; không mở bằng file://.

## 2. Nguồn và cấu hình

- Danh sách: https://openlibrary.org/subjects/fiction.json?limit=18
- Tài liệu: https://openlibrary.org/dev/docs/api/subjects
- Ảnh bìa: https://openlibrary.org/dev/docs/api/covers
- GET công khai không cần API key. Phản hồi là object chứa mảng `works`.
- LIMIT là giới hạn tối đa; số sách thực tế phụ thuộc API.
- Open Library không cung cấp giá bán hay tồn kho shop. Giá 149.000đ chỉ là demo trong `API_CONFIG.DEMO_PRICE`, không phải giá lấy từ Internet.
- Không dùng các tên sách hardcode làm dữ liệu thay cho API khi hoàn thiện.

## 3. Thứ tự đọc code / tạo file

```text
products.html              Vùng danh sách, input, thông báo, template card
  ↓
assets/js/config.js        BASE_URL, SUBJECT, LIMIT, DEMO_PRICE, URL ảnh
  ↓
assets/js/api.js           fetchBooks() và normalizeBook()
  ↓
assets/js/products.js      Tạo card, render, sự kiện, loading và lỗi
  ↓
assets/css/style.css       Responsive và giao diện dùng chung
```

Ba script nạp theo thứ tự config → api → products với `defer`. Dùng script thường để học sinh tập trung fetch/DOM trước khi học module. Các file mới có comment BƯỚC 1–6 và TODO HS.

### Bước 1 — Khung HTML

Tìm `#book-search`, `#book-status`, `#retry-books`, `#book-list`, `#book-card-template`. Template không tự hiển thị; JS sao chép mẫu rồi điền dữ liệu. `role=status` thông báo quá trình tải.

### Bước 2 — Cấu hình và fetch

Trong `config.js`, đổi SUBJECT sang `history` hoặc `science`, reload để quan sát rồi đổi về `fiction`.

Trong `api.js`, đọc luồng:

```text
Xây URL → await fetch(url) → kiểm tra response.ok
        → await response.json() → kiểm tra Array.isArray(data.works)
        → filter bản ghi có ID hợp lệ → map(normalizeBook)
```

`normalizeBook()` biến key thành id, ghép tác giả thành chuỗi, tạo URL ảnh, thêm giá demo. `data` là object, còn `data.works` mới là mảng. Không dùng `data.map()`.

### Bước 3 — Render

Trong `products.js`, đọc `formatPrice()` và `createBookCard()` trước. `cloneNode(true)` sao chép template; `textContent` điền dữ liệu chữ an toàn. Ảnh bị thiếu/hỏng dùng `book-placeholder.svg` do project cung cấp, không lấy bìa sách khác thay nhầm.

Đọc `renderBooks()` tiếp: lấy từ khóa → filter theo tên/tác giả → xóa card cũ → tạo card mới và append. Tìm trên mảng đã tải, không gọi API theo từng ký tự.

### Bước 4 — Tải dữ liệu và sự kiện

`loadBooks()` hiển thị đang tải, gọi `fetchBooks()`, render hoặc báo lỗi. Biến `isLoading` tránh các lần gọi chồng nhau. Cuối file gắn sự kiện input/click rồi tải lần đầu.

Nút “Xem nguồn Open Library” mở trang của nguồn bên ngoài, **không phải trang chi tiết nội bộ đã làm xong**. Học sinh sẽ bổ sung trang chi tiết sau.

## 4. Việc học sinh làm tiếp theo thứ tự

### Ưu tiên 1 — Củng cố danh sách

- [ ] Quan sát request trong Network và tự chỉ ra mảng works.
- [ ] Thêm select sắp xếp tên A-Z và lọc năm xuất bản.
- [ ] Thêm chọn chủ đề, gọi lại API khi đổi chủ đề.
- [ ] Không dùng sắp xếp giá để minh họa khi mọi cuốn đang có cùng giá demo.

### Ưu tiên 2 — Trang chi tiết API dùng chung

- [ ] Giữ `product-detail.html` làm khung, bỏ thông tin Horror Book viết sẵn.
- [ ] Tạo `assets/js/product-detail.js`, đọc ID bằng URLSearchParams.
- [ ] Viết `fetchBookById(id)` cho `/works/{id}.json`, kiểm tra HTTP và ID hợp lệ.
- [ ] API chi tiết là object; description có thể là chuỗi hoặc `{ value }`, ảnh dùng covers thay vì cover_id. Không giả định cấu trúc giống Subjects API.
- [ ] Nếu cần tên tác giả, chú ý works có thể trả reference tác giả thay vì name; xử lý bằng dữ liệu catalog hoặc endpoint tác giả.
- [ ] Thêm link `product-detail.html?id=...` vào card, xử lý ID thiếu/sai và lỗi mạng.
- [ ] Khi hoàn thiện, xóa adventure-detail.html, comic-detail.html, history-detail.html, maths-detail.html, science-detail.html. Không cần redirect hoặc tương thích URL chi tiết tĩnh cũ.

### Ưu tiên 3 — Trang chủ và giỏ hàng

- [ ] Tạo `assets/js/home.js`, fetch và render sách nổi bật từ cùng API.
- [ ] Xóa bộ sản phẩm hardcode khi đã thay bằng API; cập nhật link trang chủ theo đúng ID.
- [ ] Tạo `assets/js/cart.js`; chọn một key localStorage cho giỏ, lưu `[{ id, quantity }]`.
- [ ] Thêm cùng sách thì tăng số lượng; badge và giỏ giữ sau reload.
- [ ] Lấy tên/ảnh theo ID; giá dùng chính sách demo nhất quán ở mọi trang.
- [ ] Tăng/giảm/xóa, chặn số âm/lẻ/rỗng, tính tạm tính + phí vận chuyển.
- [ ] Vì API không có stock shop, phải ghi rõ giới hạn số lượng do bài demo tự đặt, không gọi đó là tồn kho API.

### Ưu tiên 4 — Validate form và tài khoản

- [ ] Checkout/liên hệ đang dùng nút type=button, chưa có JS xử lý: chuyển submit, thêm id/name/for, required và thông báo lỗi.
- [ ] Validate tên/địa chỉ sau trim, email, điện thoại; dùng preventDefault() và giữ dữ liệu khi sai.
- [ ] Giỏ rỗng không đặt hàng; xác nhận demo thành công mới xóa giỏ. Chưa có API đơn hàng thật.
- [ ] Đăng ký: chuẩn hóa email, chặn trùng email, thêm trường xác nhận mật khẩu và kiểm tra tên chỉ có khoảng trắng.
- [ ] Đọc users/currentUser có try/catch và kiểm tra cấu trúc dữ liệu.
- [ ] Đăng nhập không trim mật khẩu khác với quy tắc đăng ký; tránh lưu mật khẩu vào currentUser.
- [ ] Thêm hiện tên và Đăng xuất trên menu, xóa phiên khi đăng xuất.
- [ ] Tài khoản hiện là demo localStorage, mật khẩu dạng rõ; không dùng mật khẩu thật. Xác thực thực tế cần backend.

### Ưu tiên 5 — Dọn mã và kiểm tra

- [ ] `assets/js/main.js` là mẫu TechZone cũ, hiện không nạp trên các trang sách. Chỉ tham khảo ý tưởng hoặc xóa khi có JS mới; không nạp máy móc vì selector không khớp HTML.
- [ ] `assets/css/login.css`, `register.css` là giao diện tài khoản cũ, hiện không dùng sau khi thống nhất CSS; xóa khi xác nhận không còn tham chiếu.
- [ ] Kiểm tra link/ảnh/Console và giao diện mobile 390px.
- [ ] Cập nhật checklist theo việc thực sự đã hoàn thành; chưa làm không đánh dấu Done.

## 5. Kiểm tra trang mẫu

| Thao tác | Kết quả mong đợi |
|---|---|
| Mở sản phẩm có Internet | Có card từ request Open Library |
| Nhập tên/tác giả đang hiển thị | Kết quả được lọc |
| Nhập từ không tồn tại | Thông báo không có kết quả |
| Network Offline rồi reload | Báo lỗi và có nút Thử lại |
| Online, nhấn Thử lại | Tải lại danh sách |
| Ảnh bị lỗi | Hiện placeholder, không vỡ bố cục |
| Mobile 390px | Card một cột, nav xuống dòng, không tràn ngang |
| Mở tài khoản | Form cùng màu Reading Books, có đường về trang chủ |

Sau buổi đầu, học sinh phải tự giải thích được: URL nguồn → fetch → đọc JSON → lấy works → tạo card → đưa lên DOM. Sau đó mới làm từng ưu tiên tiếp theo.
