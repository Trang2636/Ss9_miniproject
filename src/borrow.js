// Xử lý lệnh borrow <mã sách> <mã bạn đọc>.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const { normalizeCode, availableCopies } = require('./helpers');

function nextLoanCode(loans) {
  const maxNum = loans.reduce((max, loan) => {
    const m = String(loan.code || '').match(/(\d+)$/);
    return m ? Math.max(max, Number(m[1])) : max;
  }, 0);
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function handleBorrow(args) {
  const rawBook = String((args && args[0]) || '').trim();
  const rawReader = String((args && args[1]) || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(b => b.code === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(r => r.code === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();
  const activeReaderLoans = loans.filter(l => l.reader === reader.code && l.return_date === null);

  if (activeReaderLoans.some(l => l.due_date < borrowDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (activeReaderLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(borrowDate, 14);
  const newLoan = {
    code: nextLoanCode(loans),
    book: book.code,
    reader: reader.code,
    borrow_date: borrowDate,
    due_date: dueDate,
    return_date: null,
  };
  loans.push(newLoan);
  writeData('loans', loans);

  return {
    code: 0,
    lines: [`Đã tạo phiếu ${newLoan.code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { handleBorrow };
