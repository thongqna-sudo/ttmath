TTMath V9.2.7 - TRANG CHU CONG KHAI

Nang cap tu TTMath V9.2.6 SubjectTabs Full.
- Banner trang khach rong gan sat le trai/phai, giu nguyen anh va ty le 4:1.
- Menu Toan 6 den 12 va THPT co thu muc xo xuong; bo hang chon thu muc rieng.
- Tu dong hien tat ca bai da xuat ban cong khai, uu tien bai cap nhat gan day.
- Loc theo khoi, thu muc va tu khoa; nut quay ve tat ca bai.
- Co trang thai dang tai, chua co bai, chua co cau hinh va loi mang.
- Chi hien bai isPublished=true va publishVisibility=public tu may chu.
- Neu loi tai thu muc, van hien bai cong khai tai thanh cong.
- Giu nguyen logic giao vien, hoc sinh, chuyen de, cham diem, database.

TRIEN KHAI AN TOAN LEN GITHUB PAGES
1. Sao luu repository hien tai. Giai nen goi PATCH (khuyen dung) hoac lay 3 tep sau tu goi FULL:
   20-guest-home.css
   25-publication-guest-home.js
   export-sources.js
2. Ghi de dung 3 tep tren o thu muc goc repository (cung cap voi index.html).
3. Khong xoa/ghi de cloud-config.json, Firebase Rules, index.html hay du lieu dang co tren may chu.
4. Commit, cho GitHub Pages trien khai xong, mo trang bang cua so an danh hoac Ctrl+F5.
5. Kiem tra bai da duoc giao vien xuat ban cong khai va dong bo len dung kho Firebase.

Goi FULL giu nguyen cau truc V9.2.6, bao gom cac bai kiem thu va file huong dan. Goi FULL khong chua cau hinh cloud-config.json that. Khong thay toan bo repository neu da co cau hinh/du lieu rieng.

KIEM THU
- Node regression: all 8 .cjs suites passed (including publication, scoring, sync, paths, export).
- Chromium fixtures: guest home responsive at 1900/1440/1024/390/320 px; public filter, folders, search, login modal, failure states; logged-in subject tabs and teacher/student dashboard tests passed.
- Firebase data were mocked. No live database write, no production deployment. Real page navigation was blocked by the test environment; the guest fixture uses the original banner, preloaded folder data, CSS and actual guest JavaScript.
