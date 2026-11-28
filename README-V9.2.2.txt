TTMath V9.2.2 - GITHUB PAGES ASSET PATH REPAIR

Muc tieu:
Khac phuc tinh trang giao dien tren GitHub Pages khac ban thiet ke va cac nut/thanh cong cu khong phan hoi do index.html goi tai nguyen theo css/ va js/ trong khi repository hien tai dang de cac tep tai nguyen o thu muc goc.

Thay doi:
- Chuyen cac tham chieu href="css/..." thanh href="...".
- Chuyen cac tham chieu src="js/..." thanh src="...".
- Giu nguyen data-local-module="css/..." va data-local-module="js/..." de export-sources.js van dong goi dung cac module.
- Sua export-helper.js de tai export-sources.js tu thu muc goc.
- Cap nhat duong dan trong cac bai kiem thu de chay voi cau truc flat.
- Them kiem thu xac nhan moi CSS/JS duoc tham chieu deu ton tai o thu muc goc.

Bao toan:
- Khong viet lai core app.
- Khong thay doi ID bai/chu de, cau hoi, dap an, cham diem, du lieu localStorage hoac hash mat khau.
- Khong thay doi cau hinh Firebase va Rules.
