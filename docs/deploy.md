# Hướng dẫn đưa Sổ Chi Tiêu Nhanh (v0.1) lên mạng

Ứng dụng chạy bằng **một tiến trình Node.js duy nhất** (`npm run build` rồi `npm start`), phục vụ đồng thời giao diện web tĩnh (`dist/public`) và REST API (`/api/*`) trên cổng đọc từ biến môi trường `PORT` (mặc định `3000`).

## 1. Yêu cầu môi trường
- **Node.js >= 22.5.0** (sử dụng mô-đun `node:sqlite` có sẵn, không cần cài thư viện C++ native).
- Biến môi trường:
  - `PORT`: cổng lắng nghe HTTP (Render tự cấp).
  - `DB_PATH` *(tùy chọn)*: đường dẫn tệp SQLite (mặc định `data/app.sqlite`).

## 2. Chạy thử bản chạy thật ở máy
```bash
npm run build
npm start
```
Hoặc thử với cổng tùy chọn (PowerShell trên Windows):
```powershell
$env:PORT=4100; npm start
```
Mở trình duyệt tại `http://localhost:4100` (hoặc `http://localhost:3000` nếu không đặt `PORT`) và kiểm tra:
- `GET /` hiển thị giao diện **Sổ Chi Tiêu Nhanh** cùng 4 khoản chi mẫu.
- `GET /api/health` trả về `{"ok":true,...}`.
- Thêm, lọc, xóa khoản chi và tải lại trang (F5) để kiểm tra lưu SQLite.

## 3. Các bước đưa lên Render (gói Free)
1. **Đẩy mã nguồn lên GitHub:**
   - Kiểm tra `git status` đảm bảo không có khóa API, mật khẩu, token hay tệp `data/*.sqlite`.
   - Commit hoàn chỉnh và push nhánh `main` lên repo GitHub của bạn.
2. **Tạo Web Service trên Render:**
   - Tự đăng nhập hoặc tạo tài khoản tại [render.com](https://render.com).
   - Chọn **New → Web Service** và kết nối tới repo GitHub vừa đẩy.
   - Điền cấu hình:
     - **Runtime:** `Node`
     - **Branch:** `main`
     - **Build Command:** `npm run build`
     - **Start Command:** `npm start`
     - **Instance Type:** `Free`
   - Trong mục **Environment Variables**, thêm:
     - `NODE_VERSION` = `22.18.0` (để đảm bảo Render dùng Node 22 có `node:sqlite`).
   - Không cần tự đặt `PORT` vì Render tự truyền biến môi trường `PORT`.
3. **Triển khai & gắn tag `v0.1`:**
   - Bấm **Create Web Service** và chờ trạng thái chuyển sang **Live**.
   - Kiểm tra link công khai bằng điện thoại với 2 tiêu chí chính (TC1: xem danh sách mẫu & tổng chi; TC2: thêm khoản chi mới và tải lại trang).
   - Gắn tag `v0.1` cho đúng commit đã đưa lên:
     ```bash
     git tag -a v0.1 -m "Release v0.1"
     git push origin v0.1
     ```

## 4. Giới hạn dữ liệu SQLite trên gói miễn phí
Theo tài liệu Render (`render.com/docs/free`, cần đọc lại trước khi dùng vì điều kiện có thể thay đổi):
- Dịch vụ gói miễn phí sẽ **ngủ sau khoảng 15 phút** không có truy cập; lần mở lại sau khi ngủ mất khoảng **1 phút** để khởi động.
- Ổ đĩa trên gói miễn phí là **tạm thời (ephemeral)**: tệp SQLite (`data/app.sqlite`) sẽ **bị mất** mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy bản mới.
- Khi tệp SQLite bị xóa, ứng dụng sẽ tự tạo lại cơ sở dữ liệu và nạp lại **4 khoản chi mẫu ban đầu**. Bản 0.1 chấp nhận giới hạn này và đã hiển thị cảnh báo trực tiếp ở đầu trang cho người dùng thử.

## 5. Cách quay lại bản trước (Rollback)
Nếu bản mới gặp lỗi sau khi đưa lên mạng, có 2 cách quay lại bản ổn định trước đó:

### Cách 1: Rollback nhanh trên Render Dashboard
1. Mở Web Service trên Render → vào tab **Events** hoặc **Deploys**.
2. Tìm bản deploy ổn định gần nhất (trạng thái **Live** trước đó).
3. Bấm **Rollback to this deploy** (hoặc chọn **Redeploy** bản cũ tùy giao diện Render). Render sẽ dựng lại đúng phiên bản trước mà không cần sửa code ngay lập tức.

### Cách 2: Quay lại bằng Git (khuyên dùng để đồng bộ lịch sử)
1. Kiểm tra lịch sử commit hoặc tag ổn định (`v0.1`):
   ```bash
   git log --oneline -n 5
   ```
2. Đảo ngược commit lỗi mà không xóa lịch sử:
   ```bash
   git revert <ma-commit-loi>
   git push origin main
   ```
   Render sẽ tự động build và deploy lại bản đã khôi phục. (Hoặc để xem/chạy lại đúng bản `v0.1` ở máy: `git checkout v0.1`.)
