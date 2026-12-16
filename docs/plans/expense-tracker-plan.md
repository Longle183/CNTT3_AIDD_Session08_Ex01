# Plan: Triển khai Sổ Chi Tiêu Nhanh (v0.1)

Spec tham chiếu: `docs/specs/expense-tracker.md`

## Task 1: Tầng dữ liệu SQLite & dữ liệu mẫu
- **Mục tiêu:** Tạo `src/db.js` khởi tạo bảng `expenses`, tự động seed 4 khoản chi mẫu khi bảng trống, và cung cấp các hàm `listExpenses(category)`, `createExpense({ title, amount, category })`, `deleteExpense(id)`, `getSummary(expenses)`, kèm hằng số danh mục hợp lệ.
- **Kiểm thử:** Viết `tests/db.test.js` kiểm tra seed mặc định, thêm hợp lệ, từ chối dữ liệu lỗi, lọc theo danh mục, xóa khoản chi.
- **Cách kiểm:** Chạy `npm test` — tất cả test trong `tests/db.test.js` phải đạt, và kiểm tra file SQLite được tạo tự động khi dùng đường dẫn file thật.

## Task 2: REST API Backend HTTP
- **Mục tiêu:** Tạo `src/server.js` cung cấp các endpoint:
  - `GET /api/health` → `{ ok: true }`
  - `GET /api/expenses` (hỗ trợ `?category=...`) → `{ expenses, totalAmount, count, categories }`
  - `POST /api/expenses` → validate và trả về `201` kèm khoản chi mới (hoặc `400` với thông báo lỗi tiếng Việt rõ ràng)
  - `DELETE /api/expenses/:id` → trả về `200` khi xóa thành công (hoặc `404` nếu không tồn tại)
- **Kiểm thử:** Viết `tests/api.test.js` chạy server trên cổng tạm và gọi thật các endpoint `GET`, `POST` (hợp lệ & lỗi), lọc `?category=`, `DELETE`.
- **Cách kiểm:** Chạy `npm test` — toàn bộ test DB và API đều đạt.

## Task 3: Giao diện Web Responsive (Mobile-First)
- **Mục tiêu:** Tạo `src/public/index.html`, `src/public/styles.css`, `src/public/app.js` và cấu hình `src/server.js` phục vụ giao diện tĩnh tại `/`.
  - Hiển thị banner cảnh báo dữ liệu demo SQLite trên gói miễn phí.
  - Hiển thị thẻ tổng chi tiêu + số khoản chi.
  - Form thêm khoản chi có kiểm tra hợp lệ và báo lỗi rõ ràng.
  - Bộ lọc danh mục + danh sách khoản chi kèm nút xóa.
  - Thiết kế gọn đẹp, responsive cho màn hình 375px.
- **Cách kiểm:** Chạy `npm test` và khởi động server thật, kiểm tra `GET /` trả về HTML đầy đủ, thao tác thêm/lọc/xóa qua API & giao diện, kiểm tra giữ dữ liệu sau khi tải lại.

## Task 4 (Bước 3 bài tập): Chuẩn bị bản chạy thật & viết `docs/deploy.md`
- **Mục tiêu:** Theo đúng `prompt-deploy.txt`:
  - Tạo `scripts/build.js` sao chép và kiểm tra tài sản giao diện sang `dist/public` để `npm run build` hoạt động rõ ràng.
  - Cập nhật `src/server.js` ưu tiên phục vụ `dist/public` khi tồn tại (fallback `src/public`), lắng nghe `0.0.0.0` và cổng `process.env.PORT || 3000`.
  - Viết `docs/deploy.md` hướng dẫn triển khai lên Render (gói miễn phí), nêu rõ giới hạn dữ liệu SQLite và hướng dẫn quay lại bản trước (rollback).
- **Cách kiểm:** Chạy `npm run build`, sau đó chạy `PORT=4100 npm start` ở máy, gọi kiểm tra giao diện `/` và API `/api/health`, `/api/expenses` trên cổng `4100`. Chưa đưa lên mạng, chưa commit.
