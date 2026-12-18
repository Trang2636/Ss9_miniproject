// Tiện ích chuẩn hóa mã, bỏ dấu tiếng Việt và tính số bản sách còn lại.

function normalizeCode(raw) {
  return String(raw || '').trim().toUpperCase();
}

function stripDiacritics(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

function availableCopies(book, loans) {
  const borrowed = loans.filter(l => l.book === book.code && l.return_date === null).length;
  return book.copies - borrowed;
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

module.exports = { normalizeCode, stripDiacritics, availableCopies, formatBookLine };
