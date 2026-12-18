// Lệnh trả sách: return <mã phiếu>.
const { readData, writeData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');
const { normalizeCode } = require('./helpers');

function returnBook(args) {
  const rawLoan = String(args[0] || '').trim();
  if (!rawLoan) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find(item => normalizeCode(item.code) === normalizeCode(rawLoan));
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawLoan}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentDate = today();
  loan.return_date = currentDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentDate);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
  };
}

module.exports = { returnBook };
