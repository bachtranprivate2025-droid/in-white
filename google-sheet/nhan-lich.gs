/* Nhận lịch thử váy từ web In White Brides, ghi vào Google Sheet và báo qua email.
   Dán toàn bộ file này vào Apps Script của Google Sheet (Tiện ích mở rộng > Apps Script). */

const EMAIL_BAO = '';   // Để trống: báo về email của người cài. Nhiều email thì cách nhau dấu phẩy.
const TEN_TRANG = 'Lịch thử váy';
const GIO = 'Asia/Ho_Chi_Minh';

// Thứ tự cột trong Sheet. Cột "Trạng thái" để team tự ghi, web không bao giờ ghi đè.
const COT = [
  ['Nhận lúc', 'luc'], ['Trạng thái', 'trangthai'], ['Tên', 'ten'], ['Số điện thoại', 'sdt'],
  ['Nhu cầu', 'nhucau'], ['Ngày đến thử', 'ngaythu'], ['Buổi', 'buoi'], ['Váy muốn thử', 'vay'],
  ['Ngày cưới', 'ngaycuoi'], ['Đi cùng', 'cung'], ['Ngân sách', 'ngansach'], ['Ghi chú', 'ghichu'],
  ['Bản thiết kế', 'thietke'], ['Từ kênh', 'nguon'], ['Mã', 'ma']
];
const VI_TRI = (k) => COT.findIndex((c) => c[1] === k) + 1;

function doPost(e) {
  try { return tra({ ok: nhanLich(JSON.parse(e.postData.contents)) }); }
  catch (loi) { console.error(loi); return tra({ ok: false }); }
}

// Mở link bằng trình duyệt để xem đã cài xong chưa.
function doGet() { return ContentService.createTextOutput('In White: phần nhận lịch đang chạy.'); }

// Chọn hàm này rồi bấm Chạy để cấp quyền và ghi thử một dòng.
function chayThu() {
  nhanLich({ ten: 'Khách chạy thử', sdt: '0900000000', nhucau: 'May đo riêng', vay: 'Ariane',
    ngaythu: Utilities.formatDate(new Date(Date.now() + 864e5), GIO, 'yyyy-MM-dd'), buoi: 'Buổi sáng', ngaycuoi: 'chưa chốt',
    ghichu: 'Dòng này để kiểm tra, xóa được.', ma: 'chay-thu' });
}

function nhanLich(d) {
  const x = {};
  COT.forEach(([, k]) => { x[k] = String(d[k] == null ? '' : d[k]).trim().slice(0, 1500); });
  if (!x.ten || !/^(0\d{9}|\+\d{8,15})$/.test(x.sdt) || !/^\d{4}-\d{2}-\d{2}$/.test(x.ngaythu)) return false;

  const khoa = LockService.getScriptLock();
  khoa.waitLock(10000);
  let moi;
  try {
    const s = laySheet(), cuoi = s.getLastRow(), cotMa = VI_TRI('ma');
    // Khách gửi lại cùng một lịch (mạng chập chờn, sửa thông tin) thì cập nhật dòng cũ.
    const cu = x.ma && cuoi > 1 ? s.getRange(2, cotMa, cuoi - 1, 1).getValues().findIndex((r) => String(r[0]) === x.ma) : -1;
    moi = cu < 0;
    const dong = moi ? cuoi + 1 : cu + 2;
    if (dong > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
    COT.forEach(([, k], i) => {
      if (!moi && (k === 'luc' || k === 'trangthai')) return;
      const o = s.getRange(dong, i + 1);
      if (k === 'luc') o.setNumberFormat('dd/MM/yyyy HH:mm').setValue(new Date());
      else if (k === 'trangthai') o.setValue('Mới');
      else if (k === 'ngaythu') o.setNumberFormat('dd/MM/yyyy').setValue(Utilities.parseDate(x[k], GIO, 'yyyy-MM-dd'));
      else o.setValue(x[k] ? "'" + x[k] : '');   // dấu ' giữ số 0 đầu và không cho chữ của khách chạy thành công thức
    });
    SpreadsheetApp.flush();
  } finally { khoa.releaseLock(); }

  // Email hỏng thì lịch vẫn đã nằm trong Sheet, nên không báo lỗi cho khách.
  try { baoEmail(x, moi); } catch (loi) { console.error(loi); }
  return true;
}

function laySheet() {
  const f = SpreadsheetApp.getActiveSpreadsheet();
  let s = f.getSheetByName(TEN_TRANG);
  if (s) return s;
  f.setSpreadsheetTimeZone(GIO);
  s = f.insertSheet(TEN_TRANG, 0);
  s.getRange(1, 1, 1, COT.length).setValues([COT.map((c) => c[0])]).setFontWeight('bold').setBackground('#DDE3E9');
  s.setFrozenRows(1);
  s.setColumnWidths(1, COT.length, 130);
  s.setColumnWidth(VI_TRI('ghichu'), 280);
  return s;
}

function baoEmail(x, moi) {
  const ngay = x.ngaythu.split('-').reverse().join('/');
  const dong = COT.filter(([, k]) => x[k] && !['ma', 'ngaythu', 'buoi'].includes(k)).map(([t, k]) => t + ': ' + x[k]);
  MailApp.sendEmail({
    to: EMAIL_BAO || Session.getEffectiveUser().getEmail(),
    subject: (moi ? 'Lịch thử váy mới: ' : 'Khách sửa lịch: ') + x.ten + ', ' + ngay + ' ' + x.buoi.toLowerCase(),
    body: ['Đến thử: ' + ngay + ', ' + x.buoi.toLowerCase(), ...dong, '', 'Xem tất cả lịch: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()].join('\n')
  });
}

function tra(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
