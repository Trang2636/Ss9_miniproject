# Plan: Triển khai chương trình quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Tiện ích chuẩn hóa và lệnh books

**Files:**
- Create: `src/helpers.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`.
- Produces: `normalizeCode`, `stripDiacritics`, `availableCopies`, `formatBookLine` từ `src/helpers.js`; nhánh lệnh `books` trong `run` của `src/app.js`.

**Các bước:**
1. Tạo `src/helpers.js` chứa:
   - `normalizeCode(raw)`: cắt khoảng trắng hai đầu và chuyển chữ hoa (`String(raw || '').trim().toUpperCase()`).
   - `stripDiacritics(text)`: chuẩn hóa NFD, xóa dấu tiếng Việt, đổi `đ`/`Đ` thành `d`, chuyển chữ thường.
   - `availableCopies(book, loans)`: trả `book.copies` trừ số phiếu có `loan.book === book.code && loan.return_date === null`.
   - `formatBookLine(book, loans)`: trả `` `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}` ``.
2. Cập nhật `src/app.js`: khi `params[0] === 'books'`, đọc `books` và `loans` qua `readData`, trả `{ code: 0, lines }` với mỗi sách một dòng qua `formatBookLine`.
3. Chạy kiểm tra tiêu chí 1:
   - Run: `node scripts/try.js books`
   - Expected: in 8 dòng theo thứ tự `data/books.json`, dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, cuối cùng `mã thoát 0`.
4. Dừng lại để người dùng đọc `git diff` và `git status --short`.

### Task 2: Lệnh borrow cơ bản và kiểm tra đầu vào

**Files:**
- Create: `src/borrow.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `normalizeCode` từ `src/helpers.js` (Task 1).
- Produces: `handleBorrow(args)` từ `src/borrow.js`; nhánh lệnh `borrow` trong `src/app.js`.

**Các bước:**
1. Tạo `src/borrow.js` cài đặt `handleBorrow(args)` với 3 kiểm tra đầu vào đầu tiên theo thứ tự trong `docs/contract.md`:
   - Thiếu `args[0]` hoặc `args[1]` (sau khi `.trim()`): trả `{ code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] }`.
   - Tìm sách theo `normalizeCode(args[0])`; không thấy trả `{ code: 1, errors: ['Không có sách ' + args[0].trim()] }`.
   - Tìm bạn đọc theo `normalizeCode(args[1])`; không thấy trả `{ code: 1, errors: ['Không có bạn đọc ' + args[1].trim()] }`.
2. Tạo mã phiếu mới `PMxxx` (lấy số lớn nhất hiện có trong `loans` cộng 1, đệm 3 chữ số), `borrow_date = today()`, `due_date = addDays(borrow_date, 14)`, `return_date = null`, ghi lại qua `writeData('loans', loans)`, trả `{ code: 0, lines: ['Đã tạo phiếu <mã>: <mã sách> cho <mã bạn đọc>, hạn trả <dd/mm/yyyy>'] }`.
3. Nối nhánh `borrow` trong `src/app.js`.
4. Chạy kiểm tra tiêu chí 2, 3, 4, 5, 6:
   - Run: `node scripts/try.js borrow S03 BD05`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `mã thoát 0`.
   - Run: `node scripts/try.js borrow s03 bd05 + books`
   - Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, dòng `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, và `mã thoát 0`.
   - Run: `node scripts/try.js borrow S01`
   - Expected: `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` và `mã thoát 1`.
   - Run: `node scripts/try.js borrow s99 BD01`
   - Expected: `Không có sách s99` và `mã thoát 1`.
   - Run: `node scripts/try.js borrow S01 BD09`
   - Expected: `Không có bạn đọc BD09` và `mã thoát 1`.
5. Dừng lại để người dùng đọc `git diff` và `git status --short`.

### Task 3: Ba quy định mượn sách trong lệnh borrow

**Files:**
- Modify: `src/borrow.js`

**Interfaces:**
- Consumes: `today` từ `src/dates.js`; `availableCopies` từ `src/helpers.js` (Task 1); `handleBorrow` từ `src/borrow.js` (Task 2).
- Produces: `handleBorrow` bổ sung đủ 3 quy định kiểm tra quá hạn, giới hạn 3 cuốn, và hết bản.

**Các bước:**
1. Trong `handleBorrow` của `src/borrow.js`, sau kiểm tra tồn tại bạn đọc và trước khi ghi dữ liệu, thêm đúng thứ tự 3 kiểm tra:
   - Thứ tự 4: bạn đọc có ít nhất một phiếu chưa trả với `loan.due_date < today()` → trả `{ code: 1, errors: [reader.code + ' có sách quá hạn, cần trả trước khi mượn'] }`.
   - Thứ tự 5: số phiếu chưa trả của bạn đọc `>= 3` → trả `{ code: 1, errors: [reader.code + ' đang mượn 3 cuốn, không mượn thêm được'] }`.
   - Thứ tự 6: `availableCopies(book, loans) <= 0` → trả `{ code: 1, errors: ['Sách ' + book.code + ' đã hết bản'] }`.
2. Khi có lỗi thì không gọi `writeData`, giữ nguyên dữ liệu.
3. Chạy kiểm tra tiêu chí 7, 8, 9, 10:
   - Run: `node scripts/try.js borrow S02 BD04`
   - Expected: `BD04 có sách quá hạn, cần trả trước khi mượn` và `mã thoát 1`.
   - Run: `node scripts/try.js borrow S03 BD03`
   - Expected: `BD03 đang mượn 3 cuốn, không mượn thêm được` và `mã thoát 1`.
   - Run: `node scripts/try.js borrow S02 BD05`
   - Expected: `Sách S02 đã hết bản` và `mã thoát 1`.
   - Run: `node scripts/try.js borrow S02 BD05 + books`
   - Expected: dòng `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1` và `mã thoát 0`.
4. Dừng lại để người dùng đọc `git diff` và `git status --short`.

### Task 4: Lệnh return trả sách đúng hạn và trễ hạn

**Files:**
- Create: `src/return.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`; `normalizeCode` từ `src/helpers.js` (Task 1).
- Produces: `handleReturn(args)` từ `src/return.js`; nhánh lệnh `return` trong `src/app.js`.

**Các bước:**
1. Tạo `src/return.js` cài đặt `handleReturn(args)` theo đúng thứ tự kiểm lỗi của `docs/contract.md`:
   - Thiếu mã phiếu (`!args[0] || !args[0].trim()`): trả `{ code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] }`.
   - Không tìm thấy phiếu theo `normalizeCode(args[0])`: trả `{ code: 1, errors: ['Không có phiếu ' + args[0].trim()] }`.
   - Phiếu đã có `return_date !== null`: trả `{ code: 1, errors: ['Phiếu ' + loan.code + ' đã trả ngày ' + formatDate(loan.return_date)] }`.
2. Cập nhật `loan.return_date = today()`, lưu qua `writeData('loans', loans)`. Tính `lateDays = daysBetween(loan.due_date, loan.return_date)`: nếu `lateDays > 0` thì thêm ` (trễ ${lateDays} ngày)` vào cuối câu `Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}`.
3. Nối nhánh `return` trong `src/app.js`.
4. Chạy kiểm tra tiêu chí 11, 12, 13, 14, 15:
   - Run: `node scripts/try.js return pm004`
   - Expected: `Đã trả phiếu PM004: S03 của BD03` và `mã thoát 0`.
   - Run: `node scripts/try.js return PM003`
   - Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` và `mã thoát 0`.
   - Run: `node scripts/try.js return`
   - Expected: `Cách dùng: node src/app.js return <mã phiếu>` và `mã thoát 1`.
   - Run: `node scripts/try.js return PM999`
   - Expected: `Không có phiếu PM999` và `mã thoát 1`.
   - Run: `node scripts/try.js return PM001`
   - Expected: `Phiếu PM001 đã trả ngày 02/12/2026` và `mã thoát 1`.
5. Dừng lại để người dùng đọc `git diff` và `git status --short`.

### Task 5: Lệnh overdue liệt kê phiếu quá hạn

**Files:**
- Create: `src/overdue.js`
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`.
- Produces: `handleOverdue()` từ `src/overdue.js`; nhánh lệnh `overdue` trong `src/app.js`.

**Các bước:**
1. Tạo `src/overdue.js` cài đặt `handleOverdue()`:
   - Lọc các phiếu trong `loans` có `return_date === null && due_date < today()`.
   - Sắp xếp tăng dần theo `due_date`, nếu trùng thì tăng dần theo `code`.
   - Nếu rỗng: trả `{ code: 0, lines: ['Không có phiếu quá hạn'] }`.
   - Nếu có: mỗi phiếu trả dòng `` `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, now)} ngày` ``.
2. Nối nhánh `overdue` trong `src/app.js`.
3. Chạy kiểm tra tiêu chí 16, 17 và toàn bộ bộ test hợp đồng:
   - Run: `node scripts/try.js overdue`
   - Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày`, `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, và `mã thoát 0`.
   - Run: `node scripts/try.js return PM003 + return PM009 + overdue`
   - Expected: `Không có phiếu quá hạn` và `mã thoát 0`.
   - Run: `npm test`
   - Expected: 18/18 ca pass (0 fail).
4. Dừng lại để người dùng đọc `git diff` và `git status --short`.

### Task 6: Lệnh search tìm sách theo từ khóa và cập nhật hướng dẫn

**Files:**
- Create: `src/search.js`
- Modify: `src/app.js`
- Modify: `AGENTS.md`
- Test: `test/search.test.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `stripDiacritics`, `formatBookLine` từ `src/helpers.js` (Task 1).
- Produces: `handleSearch(args)` từ `src/search.js`; nhánh `search` và dòng hướng dẫn `search` trong `USAGE` của `src/app.js`; lệnh thử `search` trong `AGENTS.md`; bộ test `test/search.test.js`.

**Các bước:**
1. Tạo `src/search.js` cài đặt `handleSearch(args)`:
   - Ghép `args.join(' ').trim()` thành `query`. Nếu rỗng: trả `{ code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] }`.
   - Chuẩn hóa `needle = stripDiacritics(query)`.
   - Lọc các sách trong `books` theo thứ tự gốc có `stripDiacritics(book.name).includes(needle)` hoặc `stripDiacritics(book.author).includes(needle)`.
   - Nếu không khớp cuốn nào: trả `{ code: 0, lines: ['Không tìm thấy sách phù hợp'] }`.
   - Nếu có: trả `{ code: 0, lines: matched.map(b => formatBookLine(b, loans)) }`.
2. Cập nhật `src/app.js`: thêm dòng `search <từ khóa>` vào `USAGE` và nối nhánh `search` vào `run`.
3. Cập nhật `AGENTS.md`: thêm dòng lệnh thử `node scripts/try.js search mang` vào mục `## Lệnh`.
4. Tạo `test/search.test.js` kiểm tra 6 tiêu chí của lệnh `search`.
5. Chạy kiểm tra tiêu chí 18–23 và `npm test`:
   - Run: `node scripts/try.js search mang`
   - Expected: `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3` và `mã thoát 0`.
   - Run: `node scripts/try.js search hung`
   - Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `mã thoát 0`.
   - Run: `node scripts/try.js search web`
   - Expected: `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1` và `mã thoát 0`.
   - Run: `node scripts/try.js search co so`
   - Expected: `S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2` và `mã thoát 0`.
   - Run: `node scripts/try.js search python`
   - Expected: `Không tìm thấy sách phù hợp` và `mã thoát 0`.
   - Run: `node scripts/try.js search`
   - Expected: `Cách dùng: node src/app.js search <từ khóa>` và `mã thoát 1`.
   - Run: `npm test`
   - Expected: 24/24 ca pass (18 ca hợp đồng + 6 ca search, 0 fail).
6. Dừng lại để người dùng đọc `git diff` và `git status --short`.
