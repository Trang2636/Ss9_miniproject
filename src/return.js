// Xử lý lệnh return <mã phiếu>.
const { readData, writeData } = require('./store');
const { today, daysBetween, formatDate } = require('./dates');
const { normalizeCode } = require('./helpers');

function handleReturn(args) {
  const rawCode = String((args && args[0]) || '').trim();
  if (!rawCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }

  const loans = readData('loans');
  const loan = loans.find(l => l.code === normalizeCode(rawCode));
  if (!loan) {
    return { code: 1, errors: [`Không có phiếu ${rawCode}`] };
  }

  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const returnDate = today();
  loan.return_date = returnDate;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, returnDate);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return {
    code: 0,
    lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`],
  };
}

module.exports = { handleReturn };
