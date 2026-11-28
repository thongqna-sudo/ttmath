TTMath V9.2.2 - GITHUB PAGES ASSET PATH REPAIR

Goi nay da duoc dong bo theo cau truc repository GitHub hien tai: cac tep CSS va JavaScript nam truc tiep o thu muc goc.

CAC BUOC CAP NHAT
1. Mo repository: https://github.com/thongqna-sudo/ttmath
2. Sao luu index.html va cac tep hien co truoc khi cap nhat.
3. Giai nen goi ZIP nay tren may tinh.
4. Tai TOAN BO CAC TEP NAM TRUC TIEP BEN TRONG goi len THU MUC GOC cua repository (noi co index.html).
   - Ghi de cac tep cung ten: index.html, cac tep .css va .js.
   - Khong dat cac tep trong mot thu muc con.
   - Giu nguyen thu muc tests/ va firebase/ neu muon luu bo kiem thu/tai lieu.
5. GitHub > Settings > Pages: Deploy from a branch, branch main, folder /(root).
6. Cho GitHub Pages deploy xong, mo https://thongqna-sudo.github.io/ttmath/ bang Ctrl+F5.

CAC DIEM DA SUA
- index.html goi CSS/JS tu thu muc goc, dung voi cau truc repository dang co.
- data-local-module van duoc giu nguyen de chuc nang dong goi/xuat index.html khong mat khoa module.
- export-helper.js doc export-sources.js tu thu muc goc.
- Khong thay doi ID bai, cau hoi, dap an, du lieu localStorage, mat khau giao vien hoac cau truc Firebase.

LUU Y
- Chuc nang dong bo lop, tai khoan va ket qua len may chu van can cau hinh Firebase/cloud-config.json hop le va Rules tuong thich.
- Khong thay the Firebase Database Rules trong goi nay.
- Sau khi deploy, kiem tra dang nhap, thanh cong cu, thu vien, tao de va giao bai.
