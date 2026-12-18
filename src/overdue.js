// Lệnh xem phiếu quá hạn: overdue.
const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function listOverdue() {
  const loans = readData('loans');
  const currentDate = today();

  const overdueLoans = loans
    .filter(loan => loan.return_date === null && loan.due_date < currentDate)
    .sort((a, b) => {
      if (a.due_date !== b.due_date) return a.due_date.localeCompare(b.due_date);
      return a.code.localeCompare(b.code);
    });

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(loan => {
    const lateDays = daysBetween(loan.due_date, currentDate);
    return `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${lateDays} ngày`;
  });

  return { code: 0, lines };
}

module.exports = { listOverdue };
