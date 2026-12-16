# AGENTS.md — Quy ước dự án Sổ Chi Tiêu Nhanh

## Stack & Ràng buộc
- Runtime: Node.js >= 22.5 (dùng sẵn `node:http`, `node:sqlite`, `node:test`, không phụ thuộc thư viện biên dịch native C++).
- Cơ sở dữ liệu: SQLite lưu tại đường dẫn cấu hình qua biến môi trường `DB_PATH` (mặc định `data/app.sqlite`).
- Chạy một tiến trình Node duy nhất: `npm run build` rồi `npm start` phục vụ cả giao diện tĩnh và REST API trên cổng `process.env.PORT || 3000`.

## Quy tắc làm việc
- Thực hiện từng task trong `docs/plans/expense-tracker-plan.md` theo đúng thứ tự.
- Mỗi task đều phải có kiểm thử tự động (`npm test`) và kiểm thực tế theo mục **Cách kiểm** trước khi commit.
- Không commit file cơ sở dữ liệu thật (`data/*.sqlite`), khóa bí mật, token hay mật khẩu.
- Giao diện viết bằng tiếng Việt, thiết kế mobile-first, không tràn ngang trên màn hình điện thoại (375px).
- Hiển thị rõ thông báo cho người dùng thử biết dữ liệu SQLite có thể quay về dữ liệu mẫu khi dịch vụ miễn phí ngủ/khởi động lại.
