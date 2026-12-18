# Quy ước dự án: Thư viện câu lạc bộ đọc sách

## Lệnh
- Chạy bộ test hợp đồng: `npm test`
- Chạy thử danh sách sách (trên bản sao dữ liệu, hôm nay 18/12/2026): `node scripts/try.js books`
- Chạy thử mượn sách: `node scripts/try.js borrow S03 BD05`
- Chạy thử trả sách: `node scripts/try.js return PM004`
- Chạy thử phiếu quá hạn: `node scripts/try.js overdue`
- Chạy thử tìm sách theo từ khóa: `node scripts/try.js search mang`
- Chạy trực tiếp app (cú pháp): `node src/app.js <lệnh> [tham số]`

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI, hàm `run(params)` và khối hướng dẫn `USAGE`.
- `src/store.js`: đọc/ghi JSON qua `readData` và `writeData` (tôn trọng biến môi trường `APP_DATA`).
- `src/dates.js`: xử lý ngày UTC (`today`, `isDate`, `addDays`, `daysBetween`, `formatDate`, `weekday`).
- `data/`: dữ liệu thật của thư viện (`data/books.json`, `data/readers.json`, `data/loans.json`).
- `docs/contract.md`: hợp đồng cố định của 4 lệnh `books`, `borrow`, `return`, `overdue`.
- `scripts/try.js`: chạy thử lệnh trên bản sao của `data/` với `TODAY=2026-12-18`.
- `test/contract.test.js`: bộ test hợp đồng công khai (18 ca).

## Quy ước code
- Dùng Node thuần (CommonJS `require`/`module.exports`), không cài thêm gói npm bên ngoài.
- Mọi thao tác đọc/ghi dữ liệu đều phải đi qua `readData` và `writeData` trong `src/store.js`.
- Ngày hiện tại phải lấy từ `today()` trong `src/dates.js`, không gọi trực tiếp `new Date()` để lấy hôm nay.
- Định dạng ngày hiển thị cho người dùng là `dd/mm/yyyy` qua `formatDate`, lưu trữ là `YYYY-MM-DD`.
- Mã sách, mã bạn đọc, mã phiếu đầu vào không phân biệt hoa thường và bỏ khoảng trắng hai đầu; kết quả in mã viết hoa chuẩn, câu lỗi "Không có ..." giữ nguyên chữ đã cắt khoảng trắng.
- Thành công in qua `console.log` và mã thoát 0; lỗi do người dùng in đúng một dòng qua `console.error`, không in `console.log`, mã thoát 1, dữ liệu giữ nguyên.
- Câu in ra, câu lỗi và thứ tự kiểm tra lỗi của 4 lệnh hợp đồng phải khớp từng chữ với `docs/contract.md`.

## Không được làm
- Không sửa tay các tệp dữ liệu thật trong `data/`; luôn dùng `node scripts/try.js` khi chạy thử.
- Không sửa `test/contract.test.js`, `docs/contract.md`, `scripts/try.js`, hoặc `package.json`.
- Không chạy `npm install` hay cài thêm thư viện ngoài.
- Không tự chạy `git add` hay `git commit` khi chưa được người dùng xác nhận.
