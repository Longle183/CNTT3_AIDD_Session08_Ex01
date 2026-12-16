# Spec: Sổ Chi Tiêu Nhanh (v0.1)

## 1. Mục tiêu
Cung cấp một ứng dụng web gọn nhẹ giúp người dùng ghi lại, xem, lọc và xóa các khoản chi tiêu hằng ngày trên cả máy tính và điện thoại. Ứng dụng chạy bằng một tiến trình Node.js duy nhất và lưu dữ liệu trong SQLite.

## 2. Phạm vi v0.1
- **Trong phạm vi:**
  - Danh sách khoản chi tiêu kèm tổng chi tiêu và số lượng khoản chi.
  - Tự động nạp 4 khoản chi mẫu khi cơ sở dữ liệu trống.
  - Thêm khoản chi mới (tên khoản chi, số tiền nguyên dương theo VND, danh mục).
  - Lọc danh sách và tổng chi theo danh mục (`Tất cả`, `Ăn uống`, `Di chuyển`, `Học tập`, `Khác`).
  - Xóa khoản chi.
  - Thông báo rõ ràng về giới hạn dữ liệu SQLite trên gói hosting miễn phí.
- **Ngoài phạm vi v0.1:**
  - Đăng nhập/tài khoản người dùng.
  - Chỉnh sửa khoản chi đã tạo, xuất CSV, biểu đồ nâng cao.

## 3. Mô hình dữ liệu (`expenses`)
| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT |
| `title` | TEXT | NOT NULL, không rỗng sau khi trim, tối đa 120 ký tự |
| `amount` | INTEGER | NOT NULL, > 0 (đơn vị: VND) |
| `category` | TEXT | NOT NULL, thuộc `['Ăn uống', 'Di chuyển', 'Học tập', 'Khác']` |
| `created_at` | TEXT | NOT NULL, thời điểm tạo dạng ISO-8601 |

## 4. Tiêu chí nghiệm thu
- **TC1 (Chính) — Hiển thị danh sách mẫu & tổng chi:** Mở trang chủ thấy tổng chi tiêu, số khoản chi, 4 khoản chi mẫu từ SQLite và thông báo giới hạn dữ liệu demo.
- **TC2 (Chính) — Thêm khoản chi & giữ sau khi tải lại:** Nhập tên hợp lệ, số tiền > 0, chọn danh mục và bấm "Thêm khoản chi" → khoản mới xuất hiện đầu danh sách, tổng chi tăng đúng, tải lại trang (F5) vẫn còn.
- **TC3 — Kiểm tra dữ liệu không hợp lệ:** Bỏ trống tên hoặc nhập số tiền <= 0 → hiển thị thông báo lỗi rõ ràng, không tạo bản ghi mới.
- **TC4 — Lọc theo danh mục:** Chọn một danh mục trong bộ lọc → danh sách chỉ hiện các khoản thuộc danh mục đó và tổng chi cập nhật theo bộ lọc; chọn "Tất cả" để hiển thị lại đầy đủ.
- **TC5 — Xóa khoản chi:** Bấm "Xóa" trên một khoản chi → khoản đó biến mất, tổng chi giảm đúng, tải lại trang (F5) vẫn không quay lại.
- **TC6 — Dùng tốt trên điện thoại:** Ở chiều rộng ~375px, không bị tràn ngang, form và nút bấm dễ thao tác.
