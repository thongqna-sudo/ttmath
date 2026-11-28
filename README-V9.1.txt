V9.1 - SIMPLE & RELIABLE SUBMISSION

Muc tieu:
- Sau khi hoc sinh nop bai, luu day du ket qua va chi tiet bai lam len he thong.
- Khong yeu cau giao vien xac nhan da nhan bai.
- Neu mat mang, giu ban ghi day du tren thiet bi va tu dong gui lai khi co ket noi.
- Khong rut gon/xoa truong detail trong ban ghi gui len may chu.
- Neu goi gui beacon vuot 48 KB, bo qua beacon va de luong CloudSync PATCH thong thuong gui day du.
- Chi hien thi trang thai da luu len he thong sau khi PATCH thanh cong va metadata hash duoc cap nhat.
- Neu ket qua da ton tai theo ma luot thi, van kich hoat lai dong bo de tranh bo sot ban ghi dang cho gui.

Quy trinh:
1. Hoc sinh nop bai.
2. Ung dung cham diem va tao ban ghi co detail/audit.
3. Luu ban ghi vao matrix_student_results_v1.
4. CloudSync gui ban ghi day du len Firebase.
5. Firebase PATCH thanh cong -> cap nhat metadata va hien thi da luu len he thong.
6. Neu offline/loi mang -> giu ban ghi local, hien thi cho luu va tu dong thu lai khi online.
7. Giao vien nhan ket qua qua luong pull/sync hien co. Khong co buoc xac nhan thu cong tu giao vien.

Gioi han:
- Chua the kiem thu Firebase that trong moi truong nay.
- Trang thai thanh cong dua tren phan hoi PATCH cua Firebase va metadata hash local; khong phai xac nhan giao vien da mo Dashboard.
- LocalStorage co gioi han dung luong; neu trinh duyet chan ghi local thi ung dung phai bao loi, khong the dam bao giu du lieu.
- Khong thay doi schema ket qua cu; cac truong bo sung/metadata duoc giu tuong thich.
