// Lệnh mở: tìm sách theo tên hoặc tác giả, không phân biệt hoa thường và dấu tiếng Việt.
const { readData } = require('./store');
const { normalizeText, availableCopies, formatBookLine } = require('./helpers');

function searchBooks(args) {
  const rawQuery = args.join(' ').trim().replace(/\s+/g, ' ');
  if (!rawQuery) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }

  const query = normalizeText(rawQuery);
  const books = readData('books');
  const loans = readData('loans');

  const matched = books.filter(
    book => normalizeText(book.name).includes(query) || normalizeText(book.author).includes(query)
  );

  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách khớp "${rawQuery}"`] };
  }

  const lines = matched.map(book => {
    const status = availableCopies(book, loans) > 0 ? 'còn' : 'hết';
    return `${formatBookLine(book, loans)} | ${status}`;
  });

  return { code: 0, lines };
}

module.exports = { searchBooks };
