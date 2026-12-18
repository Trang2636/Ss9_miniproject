// Bộ test tự viết cho lệnh mới search <từ khóa> (theo spec docs/specs/library.md).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const APP = path.join(ROOT, 'src', 'app.js');

function runApp(args) {
  const clone = fs.mkdtempSync(path.join(os.tmpdir(), 'search-test-'));
  fs.cpSync(path.join(ROOT, 'data'), clone, { recursive: true });
  const env = { ...process.env, APP_DATA: clone, TODAY: '2026-12-18' };
  try {
    const r = spawnSync(process.execPath, [APP, ...args], { encoding: 'utf8', env, timeout: 20000 });
    return {
      code: r.status,
      out: (r.stdout || '').replace(/\r\n/g, '\n').trim(),
      err: (r.stderr || '').replace(/\r\n/g, '\n').trim(),
    };
  } finally {
    fs.rmSync(clone, { recursive: true, force: true });
  }
}

test('search: tìm theo chủ đề trong tên sách không dấu', () => {
  const r = runApp(['search', 'mang']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, 'S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3');
});

test('search: tìm theo tên tác giả không dấu', () => {
  const r = runApp(['search', 'hung']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, 'S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2');
});

test('search: hiển thị sách đã hết bản (0/1)', () => {
  const r = runApp(['search', 'web']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, 'S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1');
});

test('search: tìm từ khóa nhiều từ không cần ngoặc kép', () => {
  const r = runApp(['search', 'co', 'so']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, 'S04 | Cơ sở dữ liệu | Phạm Thị Lan | còn 1/2');
});

test('search: không tìm thấy sách phù hợp', () => {
  const r = runApp(['search', 'python']);
  assert.strictEqual(r.code, 0);
  assert.strictEqual(r.out, 'Không tìm thấy sách phù hợp');
});

test('search: thiếu từ khóa báo cách dùng và mã thoát 1', () => {
  const r = runApp(['search']);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(r.out, '');
  assert.strictEqual(r.err, 'Cách dùng: node src/app.js search <từ khóa>');
});
