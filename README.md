# Báo tường điện tử – Khoa SPQS

Website responsive/PWA cho số báo đặc biệt Xuân Đinh Mùi 2027. Có trang độc giả và trang quản trị nội dung.

## 1. Cấu trúc
- `index.html`: trang chủ độc giả.
- `admin.html`: trang quản trị.
- `app.js`, `styles.css`: giao diện và chức năng độc giả.
- `admin.js`, `admin.css`: đăng nhập và CRUD bài viết.
- `config.js`: cấu hình Supabase.
- `supabase/schema.sql`: cấu trúc bảng và chính sách truy cập.
- `manifest.webmanifest`, `service-worker.js`: hỗ trợ cài lên màn hình chính và cache cơ bản.
- `assets/`: biểu trưng, ảnh banner và ảnh minh họa.

## 2. Kết nối Supabase
1. Tạo project tại https://supabase.com.
2. Vào SQL Editor, chạy toàn bộ `supabase/schema.sql`.
3. Vào Project Settings → API, lấy Project URL và anon/publishable key.
4. Điền hai giá trị vào `config.js`. Tuyệt đối không dùng `service_role` key.
5. Trong Authentication → Users, tạo tài khoản cho Ban Biên tập.
6. Sau khi tạo user, chạy câu lệnh SQL mẫu ở cuối `supabase/schema.sql`, thay `EMAIL_BAN_BIEN_TAP` bằng email tài khoản để cấp role `admin`.
7. Nếu có nhiều biên tập viên, tạo user cho từng người và thêm từng tài khoản vào `profiles` với role `admin`.
8. Mở `admin.html`, đăng nhập và thử tạo bài viết.

### Quyền quản trị
SQL tạo bảng `profiles` với vai trò `admin` và `editor`. Chỉ tài khoản được cấp `admin` mới được thêm, sửa, xóa và xem bản nháp. Người đọc chỉ xem bài đã xuất bản. Hãy cấp quyền admin bằng câu lệnh mẫu trong `supabase/schema.sql`. Không mở quyền ghi công khai cho mọi người.

## 3. Đưa website lên GitHub Pages
1. Tạo repository GitHub mới, ví dụ `bao-tuong-khoa-spqs`.
2. Tải toàn bộ nội dung thư mục dự án lên repository (giữ nguyên cấu trúc).
3. Vào Settings → Pages → Deploy from a branch → chọn `main` và `/root`.
4. Chờ GitHub Pages cấp URL. Có thể kết nối tên miền riêng trong mục Pages.
5. Trang đọc là `/`; trang quản trị là `/admin.html`.

## 4. Cài như ứng dụng điện thoại
Mở website bằng Chrome/Safari trên điện thoại → menu trình duyệt → “Thêm vào màn hình chính” hoặc “Install app”. PWA cần chạy qua HTTPS (GitHub Pages đáp ứng).

## 5. Cập nhật banner
Ảnh banner đang đặt trong `assets/`. Nếu tên ảnh thực tế khác `banner-xuan-2027.jpg`, sửa thuộc tính `src` của `#heroBanner` trong `index.html` cho đúng tên file.

## 6. Các lưu ý trước khi sử dụng chính thức
- Điền thông tin Supabase và kiểm tra đăng nhập/quyền truy cập.
- Cấp role `admin` cho từng thành viên Ban Biên tập trong bảng `profiles`.
- Kiểm tra bucket `article-media` đã được tạo và chính sách Storage đã được áp dụng.
- PWA cache giao diện cơ bản; dữ liệu bài viết cần kết nối mạng để tải bản mới.

## Trình soạn thảo, hình ảnh và audio
- Trình soạn thảo hỗ trợ in đậm, in nghiêng, gạch chân, tiêu đề, danh sách, trích dẫn.
- Có thể tải ảnh bìa hoặc chèn ảnh vào nội dung từ điện thoại/máy tính.
- Mỗi bài có thể gắn URL audio hoặc tải tệp MP3/M4A/WAV/OGG lên Supabase Storage.
- Khi mở bài, trình phát audio hiển thị trước nội dung; độc giả nhấn Play để nghe, tạm dừng hoặc tua.
- Audio là bản thu âm do Ban Biên tập chuẩn bị, chưa tự động chuyển văn bản thành giọng đọc.
- Chạy toàn bộ `supabase/schema.sql` để bổ sung cột audio và cấu hình kho lưu media.
