// Lệnh mượn sách: borrow <mã sách> <mã bạn đọc>.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate } = require('./dates');
const { normalizeCode, availableCopies, nextLoanCode } = require('./helpers');

function hasOverdueLoan(readerCode, loans, currentDate) {
  const target = normalizeCode(readerCode);
  return loans.some(
    loan => loan.return_date === null && normalizeCode(loan.reader) === target && loan.due_date < currentDate
  );
}

function countReaderLoans(readerCode, loans) {
  const target = normalizeCode(readerCode);
  return loans.filter(loan => loan.return_date === null && normalizeCode(loan.reader) === target).length;
}

function borrowBook(args) {
  const rawBook = String(args[0] || '').trim();
  const rawReader = String(args[1] || '').trim();
  if (!rawBook || !rawReader) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }

  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find(item => normalizeCode(item.code) === normalizeCode(rawBook));
  if (!book) {
    return { code: 1, errors: [`Không có sách ${rawBook}`] };
  }

  const reader = readers.find(item => normalizeCode(item.code) === normalizeCode(rawReader));
  if (!reader) {
    return { code: 1, errors: [`Không có bạn đọc ${rawReader}`] };
  }

  const borrowDate = today();

  if (hasOverdueLoan(reader.code, loans, borrowDate)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }

  if (countReaderLoans(reader.code, loans) >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }

  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const dueDate = addDays(borrowDate, 14);
  const code = nextLoanCode(loans);
  const newLoan = {
    code,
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
    lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`],
  };
}

module.exports = { borrowBook, hasOverdueLoan, countReaderLoans };
