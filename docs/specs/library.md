# Spec: Chương trình quản lý thư viện câu lạc bộ Đọc sách

Người duyệt: Trang · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn một chương trình dòng lệnh hỗ trợ xem danh sách sách, mượn trả sách theo đúng quy định câu lạc bộ, kiểm tra phiếu quá hạn và tìm nhanh sách theo từ khóa tên sách hoặc tác giả, để thay thế sổ tay và trả lời ngay cho các bạn còn hay hết bản.

## Các cách đã cân nhắc cho phần mở (tìm kiếm sách)

- Cách 1 (đã chọn): Thêm một lệnh `search <từ khóa>` nối toàn bộ tham số sau `search` thành một chuỗi từ khóa, bỏ dấu tiếng Việt (kể cả đ/Đ) và không phân biệt hoa thường, khớp chuỗi con trên cả tên sách lẫn tên tác giả, in kết quả theo đúng định dạng của lệnh `books` (có sẵn số bản còn/tổng bản).
- Cách 2: Tách hai lệnh riêng `search-name` và `search-author`. Không chọn vì chị Ngọc muốn gõ một lệnh duy nhất là ra ngay dù là chủ đề hay tên tác giả.

## Tiêu chí chấp nhận

### Hợp đồng 4 lệnh cố định

1. Xem danh sách sách: `node scripts/try.js books` → in đủ 8 đầu sách theo thứ tự trong dữ liệu, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ: `node scripts/try.js borrow S03 BD05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách ghi lại dữ liệu và chấp nhận mã viết thường: `node scripts/try.js borrow s03 bd05 + books` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3` → mã thoát 0.
4. Mượn sách thiếu tham số: `node scripts/try.js borrow S01` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
5. Mượn sách không có trong dữ liệu (giữ nguyên chữ người gõ): `node scripts/try.js borrow s99 BD01` → `Không có sách s99` → mã thoát 1.
6. Mượn sách khi không có bạn đọc: `node scripts/try.js borrow S01 BD09` → `Không có bạn đọc BD09` → mã thoát 1.
7. Mượn sách khi bạn đọc có phiếu quá hạn (ưu tiên kiểm trước lỗi hết bản): `node scripts/try.js borrow S02 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
8. Mượn sách khi bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
9. Mượn sách khi sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
10. Mượn sách báo lỗi thì dữ liệu giữ nguyên: `node scripts/try.js borrow S02 BD05 + books` → `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` → mã thoát 0.
11. Trả sách đúng hạn (chấp nhận mã viết thường): `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
12. Trả sách trễ hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
13. Trả sách thiếu mã phiếu: `node scripts/try.js return` → `Cách dùng: node src/app.js return <mã phiếu>` → mã thoát 1.
14. Trả phiếu không tồn tại: `node scripts/try.js return PM999` → `Không có phiếu PM999` → mã thoát 1.
15. Trả phiếu đã trả trước đó: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
16. Xem phiếu quá hạn (hạn sớm trước): `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
17. Trả hết phiếu quá hạn thì không còn phiếu quá hạn: `node scripts/try.js return PM003 + return PM009 + overdue` → `Không có phiếu quá hạn` → mã thoát 0.

### Phần mở: lệnh `search <từ khóa>`

18. Tìm theo chủ đề trong tên sách, gõ không dấu và chữ thường: `node scripts/try.js search mang` → `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` → mã thoát 0.
19. Tìm theo tên tác giả, gõ không dấu và chữ thường: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
20. Tìm sách đang hết bản (hiển thị rõ số bản còn 0/1): `node scripts/try.js search web` → `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1` → mã thoát 0.
21. Tìm với từ khóa nhiều từ ghép bằng dấu cách (không cần ngoặc kép): `node scripts/try.js search co so` → `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` → mã thoát 0.
22. Tìm không có sách khớp: `node scripts/try.js search python` → `Không tìm thấy sách phù hợp` → mã thoát 0.
23. Thiếu từ khóa khi gọi lệnh tìm kiếm: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không làm lệnh thêm sách mới, sửa tên sách hoặc xóa đầu sách (chị Ngọc tự sửa trực tiếp tệp JSON khi cần).
- Không phân trang, không sắp xếp tùy chỉnh kết quả tìm kiếm (giữ nguyên thứ tự trong `books.json` vì thư viện chỉ có ít đầu sách).
- Không làm lệnh gia hạn phiếu mượn, phạt tiền trễ hạn hay quản lý thêm/xóa bạn đọc.
- Không xây dựng giao diện web, giao diện đồ họa hay dùng cơ sở dữ liệu ngoài.
