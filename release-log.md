# Nhật ký bản 0.1

Link chạy: https://so-chi-tieu-nhanh.onrender.com
Dịch vụ dùng: Render Web Service (gói Free, Node 22.18.0)
Commit gắn tag v0.1: `70aff3f`

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Khởi tạo | Tạo `AGENTS.md`, spec `docs/specs/expense-tracker.md`, plan `docs/plans/expense-tracker-plan.md`, `package.json`, `.gitignore` | Kiểm tra cấu trúc thư mục và nội dung spec/plan có đủ tiêu chí nghiệm thu và mục "cách kiểm" | Đạt | Không |
| Task 1 | Tạo tầng dữ liệu SQLite (`src/db.js`) có tự seed 4 khoản chi mẫu, CRUD và validate dữ liệu | Chạy `npm test` (6/6 test trong `tests/db.test.js`, gồm test ghi tệp SQLite thật và mở lại) | Đạt | Không |
| Task 2 | Xây dựng HTTP REST API (`src/server.js`) cho `/api/health`, `GET/POST /api/expenses`, `DELETE /api/expenses/:id` | Chạy `npm test` (10/10 test DB + API integration test gọi HTTP thật) | Đạt | Không |
| Task 3 | Xây dựng giao diện web mobile-first (`src/public/`) kèm banner lưu ý dữ liệu SQLite, tổng chi, form thêm có báo lỗi, lọc danh mục, nút xóa và phục vụ file tĩnh từ `src/server.js` | Chạy `npm test` (11/11 test gồm kiểm tra `GET /`, `/styles.css`, `/app.js`) | Đạt | Không |
| Bước 3 (Deploy prep) | Chuẩn bị bản chạy thật theo `prompt-deploy.txt`: thêm `scripts/build.js`, viết `docs/deploy.md`, chạy thử `npm run build` rồi `npm start` với biến `PORT` | Chạy `npm run build`, `npm test` (11/11), và khởi động thật `PORT=4100 npm start` gọi thử `/`, `/api/health`, `/api/expenses` | Đạt | Không |
| Bước 4 & 5 (Deploy & Tự kiểm) | Đưa repo lên Render Free (`NODE_VERSION=22.18.0`), gắn và đẩy tag `v0.1` cho commit `70aff3f`, kiểm thực tế TC1–TC6 trên cả máy cục bộ và link thật (bao gồm khung điện thoại `375x812`) | Mở thật `http://localhost:4100` và `https://so-chi-tieu-nhanh.onrender.com` trên trình duyệt, thao tác đủ TC1–TC6 và F5 kiểm lưu SQLite | Đạt | Không |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| TC1 (Chính): Mở trang chủ thấy tổng chi tiêu, 4 khoản chi mẫu từ SQLite và thông báo giới hạn dữ liệu | Đạt (tổng `270.000 ₫`, 4 khoản mẫu, hiện rõ banner cảnh báo SQLite) | Đạt (tổng `270.000 ₫`, 4 khoản mẫu, hiện rõ banner cảnh báo SQLite) |
| TC2 (Chính): Thêm khoản chi mới → hiện ngay đầu danh sách, tổng chi cập nhật, F5 vẫn còn | Đạt (thêm "Trà sữa test" `45.000 ₫` → lên đầu, tổng `315.000 ₫`, F5 vẫn giữ nguyên) | Đạt (thêm "Trà sữa online" `45.000 ₫` → lên đầu, tổng `315.000 ₫`, F5 vẫn giữ nguyên) |
| TC3: Để trống tên hoặc số tiền <= 0 → hiện lỗi rõ ràng, không tạo bản ghi rác | Đạt (kiểm tên rỗng, `0`, `-1000` đều báo lỗi tiếng Việt rõ ràng, không tạo bản ghi rác) | Đạt (kiểm tên rỗng, `0`, `-1000` đều báo lỗi tiếng Việt rõ ràng, không tạo bản ghi rác) |
| TC4: Lọc theo danh mục → danh sách và tổng chi chỉ tính danh mục đã chọn | Đạt (lọc `Ăn uống` còn 3 khoản tổng `125.000 ₫`; chọn lại `Tất cả` về đủ 5 khoản `315.000 ₫`) | Đạt (lọc `Ăn uống` còn 3 khoản tổng `125.000 ₫`; chọn lại `Tất cả` về đủ 5 khoản `315.000 ₫`) |
| TC5: Xóa khoản chi → biến mất khỏi danh sách, tổng chi giảm đúng, F5 không quay lại | Đạt (xóa "Trà sữa test" → về 4 khoản tổng `270.000 ₫`, F5 không quay lại) | Đạt (xóa "Trà sữa online" → về 4 khoản tổng `270.000 ₫`, F5 không quay lại) |
| TC6: Mở ở kích thước điện thoại (~375px) không tràn ngang, nút bấm dễ thao tác | Đạt (kiểm trên khung `375x812`, bố cục gọn, không tràn ngang, nút dễ bấm) | Đạt (kiểm trên khung `375x812`, bố cục gọn, không tràn ngang, nút dễ bấm) |

## Cách quay lại bản trước

1. **Trên Render Dashboard:** Vào tab **Deploys/Events** của Web Service → chọn bản deploy ổn định trước đó → bấm **Rollback to this deploy**.
2. **Bằng Git:** Chạy `git revert <ma-commit-loi>` rồi `git push origin main` để Render tự build lại bản ổn định (hoặc kiểm tra lại đúng bản 0.1 bằng `git checkout v0.1`). Chi tiết xem trong `docs/deploy.md`.

## Giới hạn người dùng thử cần biết

- Bản 0.1 chạy trên gói miễn phí (như Render Free): dịch vụ sẽ ngủ sau khoảng 15 phút không có truy cập và mất khoảng 1 phút để khởi động lại.
- Tệp cơ sở dữ liệu SQLite không được lưu bền vững trên đĩa ở gói miễn phí: khi dịch vụ ngủ, khởi động lại hoặc deploy lại, dữ liệu mới thêm sẽ mất và ứng dụng tự quay về 4 khoản chi mẫu ban đầu.
