/* =====================================================================
   FILE NÀY ANH SỬA ĐƯỢC. Mở bằng Notepad, sửa chữ trong dấu nháy '...',
   lưu lại, rồi tải thư mục lên lại. Không cần đụng file nào khác.
   ===================================================================== */
window.IWB = {
  zalo: '0588996886',
  giaChung: '15.000.000đ',      // hiện cho váy chưa có giá riêng

  // Dán link Google Apps Script vào đây để lịch hẹn tự về Google Sheet.
  // Để trống: khách copy lịch và gửi qua Zalo.
  // Link lấy sau khi cài file google-sheet/nhan-lich.gs vào Google Sheet.
  nhanLich: '',

  // ----- Trang đặt lịch -----
  // Câu trả lời để trống thì web tự ẩn câu hỏi đó.
  phiThu: '',        // Ví dụ: 'Buổi thử đầu tiên miễn phí.'
  thoiLuong: '',     // Ví dụ: 'Khoảng 90 phút, một mình bạn một khung giờ.'
  guiXe: '',         // Ví dụ: 'Gửi xe máy ngay dưới toà nhà.'

  // Các mức ngân sách khách chọn.
  nganSach: ['15 đến 20 triệu', '20 đến 30 triệu', 'Trên 30 triệu', 'Chưa rõ'],

  // Ngày tiệm nghỉ, khách không chọn được. Viết năm-tháng-ngày.
  // Ví dụ: ['2027-02-05', '2027-02-06'],
  ngayNghi: [],

  // Tên váy. Đổi vế phải là đổi trên cả web.
  ten: {
    'ariane': 'Ariane',
    'sabine': 'Sabine',
    'soline': 'Soline',
    'look-4': 'Look 4',
    'look-1': 'Look 1',
    'solace': 'Solace',
    'peplum': 'Đường cắt 01',
    'hoa-ngoc': 'Đường cắt 02',
    'lech-vai': 'Đường cắt 03',
    'tre-vai': 'Đường cắt 04',
    'blossom-01': 'Blossom 01',
    'blossom-06': 'Blossom 06',
  },

  // Giá "từ" của từng váy. Ví dụ: 'ariane': { thue: '18.000.000đ', may: '35.000.000đ' },
  gia: {
  },

  // Thêm ảnh mới cho váy: bỏ ảnh vào thư mục web/anh, rồi ghi tên file ở đây.
  // Ví dụ: 'ariane': ['anh/ariane-moi-1.jpg', 'anh/ariane-moi-2.jpg'],
  anhThem: {
  }
};
