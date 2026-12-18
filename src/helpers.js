// Các hàm chuẩn hóa và tính toán dùng chung cho ứng dụng thư viện.

function normalizeCode(code) {
  return String(code || '').trim().toUpperCase();
}

function normalizeText(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function countBorrowed(bookCode, loans) {
  const target = normalizeCode(bookCode);
  return loans.filter(loan => loan.return_date === null && normalizeCode(loan.book) === target).length;
}

function availableCopies(book, loans) {
  return book.copies - countBorrowed(book.code, loans);
}

function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const loan of loans) {
    const match = String(loan.code || '').match(/(\d+)$/);
    if (match) {
      const value = Number(match[1]);
      if (value > maxNum) maxNum = value;
    }
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

module.exports = {
  normalizeCode,
  normalizeText,
  countBorrowed,
  availableCopies,
  formatBookLine,
  nextLoanCode,
};
