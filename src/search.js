// Xử lý lệnh search <từ khóa> tìm sách theo tên sách hoặc tên tác giả (không dấu, không phân biệt hoa thường).
const { readData } = require('./store');
const { stripDiacritics, formatBookLine } = require('./helpers');

function handleSearch(args) {
  const query = (args || []).join(' ').trim();
  if (!query) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const needle = stripDiacritics(query);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    b => stripDiacritics(b.name).includes(needle) || stripDiacritics(b.author).includes(needle)
  );

  if (!matched.length) {
    return { code: 0, lines: ['Không tìm thấy sách phù hợp'] };
  }

  return { code: 0, lines: matched.map(b => formatBookLine(b, loans)) };
}

module.exports = { handleSearch };
