// Xử lý lệnh overdue liệt kê các phiếu quá hạn chưa trả.
const { readData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');

function handleOverdue() {
  const now = today();
  const loans = readData('loans');
  const overdueLoans = loans
    .filter(l => l.return_date === null && l.due_date < now)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (!overdueLoans.length) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }

  const lines = overdueLoans.map(
    l => `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${daysBetween(l.due_date, now)} ngày`
  );
  return { code: 0, lines };
}

module.exports = { handleOverdue };
