TTMath V9.2.5 - GIAO DIỆN DASHBOARD HỌC SINH & GIÁO VIÊN
Nâng cấp trực tiếp từ TTMath V9.2.4 Fix Hiển Thị Công Khai.

GIAO DIỆN
- Giáo viên: xanh navy - xanh dương - tím. Học sinh: xanh dương - xanh ngọc.
- 7 thẻ thống kê nhiều màu, biểu tượng SVG nội bộ, biểu đồ phân bố điểm,
  biểu đồ tiến độ học sinh, bộ lọc rõ nhãn, màu điểm theo khoảng, bảng kết quả
  cuộn ngang trên điện thoại. Phần bài đang làm dở cùng phong cách học sinh.
- Cửa sổ dashboard cuộn dọc độc lập; kích thước thích ứng từ 320px.
- Không thêm thư viện/CDN mới. Không đổi trang chủ, công thức chấm điểm, ID đề,
  khóa localStorage, phân quyền, đăng nhập, quy chế thi hay Firebase.
- Giữ nguyên bản sửa hiển thị công khai V9.2.4 và nguồn xuất HTML độc lập.

CẬP NHẬT TRANG ĐANG CHẠY (KHUYẾN NGHỊ)
1. Sao lưu các tệp hiện tại trên repository.
2. Giải nén bản PATCH. Ghi đè đúng 5 tệp vào thư mục gốc có index.html:
   21-student-dashboard.css
   22-dashboard-analytics.css
   26-student-dashboard.js
   27-dashboard-analytics.js
   export-sources.js
3. Không ghi đè cloud-config.json, Firebase Rules hoặc index.html đã tùy chỉnh.
4. Sau khi GitHub Pages deploy xong, Ctrl+F5 rồi đăng nhập và mở Dashboard.
   Với bản HTML độc lập, sử dụng chức năng xuất HTML hiện có để xuất lại.
5. Bản FULL ZIP dành cho sao lưu hoặc triển khai mới; các tệp gốc không liên
   quan được giữ nguyên. Không đặt tệp CSS/JS trong thư mục con.

KIỂM THỬ
- 8 bộ kiểm thử Node .cjs của bản gốc: PASS.
- Kiểm thử Chromium bổ sung (tests/dashboard-ui.py): PASS. Mô phỏng xác thực,
  dữ liệu kết quả và bộ nhớ; kiểm tra phân quyền GV/HS, 7 thống kê, phân bố
  điểm, tìm kiếm/lọc, làm mới, CSV, bài làm, nhật ký, sao lưu/khôi phục,
  tiếp tục bài dở, ẩn dashboard lúc thi, bố cục 1440/390/320px; không lỗi JS.
- Ảnh xem trước được chụp từ giao diện thật với dữ liệu minh họa.
- Chưa kiểm tra trên Firebase/GitHub Pages sản xuất vì không có cấu hình
  hay quyền truy cập tài khoản thật. Cần kiểm tra lại sau triển khai.
