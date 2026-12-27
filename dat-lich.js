// Trang đặt lịch: ba bước, tự lưu nháp, gửi về Google Sheet hoặc qua Zalo.
(() => {
const C = window.IWB || {}, VAY = window.IWB_VAY || [];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const f = $('#lich'); if (!f) return;
const tao = (t, chu, lop) => { const e = document.createElement(t); if (chu != null) e.textContent = chu; if (lop) e.className = lop; return e; };
const nho = { doc: (kho, k) => { try { return JSON.parse(kho().getItem(k)); } catch { return null; } }, ghi: (kho, k, v) => { try { v == null ? kho().removeItem(k) : kho().setItem(k, JSON.stringify(v)); } catch {} } };
const may = () => localStorage, phien = () => sessionStorage;
const tenVay = (s) => (C.ten && C.ten[s]) || (VAY.find((v) => v.s === s) || {}).t || s;
const so = (n) => String(n).padStart(2, '0');
const iso = (d) => d.getFullYear() + '-' + so(d.getMonth() + 1) + '-' + so(d.getDate());
const tuIso = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const them = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const THU = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const docNgay = (s) => { const d = tuIso(s); return THU[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); };

$$('[data-gia-chung]').forEach((e) => { e.textContent = C.giaChung || '15.000.000đ'; });

// khách đến từ đâu: đặt link dat-lich.html?tu=instagram ở bio để biết kênh nào ra lịch
const thamSo = new URLSearchParams(location.search);
const nguon = (thamSo.get('tu') || thamSo.get('utm_source') || (nho.doc(phien, 'iwb-nguon') || '')).slice(0, 40);
if (nguon) nho.ghi(phien, 'iwb-nguon', nguon);

/* ---------- váy ---------- */
let chon = (nho.doc(may, 'iwb-vay') || []).filter((s) => VAY.some((v) => v.s === s));
const tuHash = location.hash.slice(1);
if (VAY.some((v) => v.s === tuHash) && !chon.includes(tuHash)) { chon.push(tuHash); nho.ghi(may, 'iwb-vay', chon); }
const nen = $('#nen'), nenTen = $('#nen-ten'), nenGoc = { src: nen.getAttribute('src'), alt: nen.alt };
const doiNen = (s) => {
  const v = VAY.find((x) => x.s === s);
  if (matchMedia('(max-width:760px)').matches) return;
  const src = v ? 'anh/' + v.a + '.webp' : nenGoc.src;
  nenTen.hidden = !v; nenTen.textContent = v ? tenVay(s) : '';
  if (nen.getAttribute('src') === src) return;
  nen.src = src; nen.alt = v ? 'Váy ' + tenVay(s) : nenGoc.alt; nen.style.objectPosition = v ? '50% 20%' : '';
};
const tu = $('#tu');
[...VAY].sort((a, b) => chon.includes(b.s) - chon.includes(a.s)).forEach((v) => {
  const b = tao('button'), k = tao('span'), i = new Image();
  b.type = 'button'; b.dataset.s = v.s; i.src = 'anh/' + v.a + '-s.webp'; i.alt = ''; i.loading = 'lazy'; i.width = 640; i.height = 853;
  k.append(i); k.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2.5 9.5l4 4 9-9.5"/></svg>');
  b.append(k, tenVay(v.s)); tu.append(b);
  b.addEventListener('click', () => { const co = chon.includes(v.s); chon = co ? chon.filter((x) => x !== v.s) : [...chon, v.s]; nho.ghi(may, 'iwb-vay', chon); veVay(); });
});
const veVay = () => {
  $$('button', tu).forEach((b) => b.setAttribute('aria-pressed', chon.includes(b.dataset.s)));
  $('#dem-vay').textContent = chon.length ? 'Đã chọn ' + chon.length : '';
  doiNen(chon[chon.length - 1]);
};

/* ---------- bản thiết kế từ trang may đo ---------- */
const DANG = { xoe: 'xòe', om: 'ôm', suong: 'suông', phong: 'phồng', ngan: 'ngắn' };
let phac = nho.doc(may, 'iwb-phac'); if (!phac || !DANG[phac.dang]) phac = null;
const taPhac = (p) => ['Dáng ' + DANG[p.dang], [].concat(p.lieu || []).join(', ').toLowerCase(), String(p.lung || '').toLowerCase(), p.chu && 'thêu “' + p.chu + '”'].filter(Boolean).join(', ') + '.';
if (phac) {
  const h = $('#phac'), i = new Image(); i.src = 'anh/ve-' + phac.dang + '.webp'; i.alt = 'Phác thảo dáng váy';
  $('div', h).append(i); $('p', h).textContent = 'Bản thiết kế của bạn: ' + taPhac(phac); h.hidden = false;
  $('button', h).onclick = () => { phac = null; nho.ghi(may, 'iwb-phac', null); h.hidden = true; };
}

/* ---------- ngân sách ---------- */
(C.nganSach || []).forEach((x) => { const l = tao('label', null, 'chip-o'), i = tao('input'); i.type = 'radio'; i.name = 'ngansach'; i.value = x; l.append(i, x); $('#ngansach').append(l); });
if (!(C.nganSach || []).length) $('#ngansach').parentElement.hidden = true;

/* ---------- lịch chọn ngày thử ---------- */
const homNay = new Date(), mai = them(homNay, 1), nghi = C.ngayNghi || [];
const dauTuan = them(mai, -((mai.getDay() + 6) % 7)), TRANG_CUOI = 6;
let trang = 0, ngayThu = '';
const veLich = () => {
  const h = $('#lich-ngay'), a = them(dauTuan, trang * 28), z = them(a, 27); h.textContent = '';
  const dau = trang ? a : mai, t = (d) => 'Tháng ' + (d.getMonth() + 1);
  $('#thang').textContent = dau.getMonth() === z.getMonth() ? t(z) + ', ' + z.getFullYear() : dau.getFullYear() === z.getFullYear() ? t(dau) + ' và ' + t(z).toLowerCase() + ', ' + z.getFullYear() : t(dau) + ', ' + dau.getFullYear() + ' và ' + t(z).toLowerCase() + ', ' + z.getFullYear();
  for (let i = 0; i < 28; i++) {
    const d = them(a, i), s = iso(d), b = tao('button', d.getDate() === 1 ? '1/' + (d.getMonth() + 1) : d.getDate());
    b.type = 'button'; b.dataset.d = s; b.disabled = d < mai && iso(d) !== iso(mai) || nghi.includes(s);
    b.setAttribute('aria-label', docNgay(s) + (nghi.includes(s) ? ', tiệm nghỉ' : '')); b.setAttribute('aria-pressed', s === ngayThu);
    b.onclick = () => { ngayThu = s; $$('button', h).forEach((x) => x.setAttribute('aria-pressed', x === b)); bao('ngaythu', ''); luu(); };
    h.append(b);
  }
  $('#lui').disabled = !trang; $('#toi').disabled = trang === TRANG_CUOI;
};
$('#lui').onclick = () => { trang--; veLich(); }; $('#toi').onclick = () => { trang++; veLich(); };

/* ---------- ngày cưới ---------- */
const E = f.elements;
for (let i = 0; i < 24; i++) { const d = new Date(homNay.getFullYear(), homNay.getMonth() + i, 1); E.thangcuoi.append(new Option('Tháng ' + (d.getMonth() + 1) + '/' + d.getFullYear(), iso(d).slice(0, 7))); }
E.thangcuoi.append(new Option('Muộn hơn nữa', 'muon'));
const veNgayCuoi = () => {
  const t = E.thangcuoi.value, cu = E.ngaycuoi.value, co = t && t !== 'muon';
  E.ngaycuoi.length = 1; E.ngaycuoi.disabled = !co;
  if (co) { const [y, m] = t.split('-').map(Number), n = new Date(y, m, 0).getDate(); for (let i = 1; i <= n; i++) E.ngaycuoi.append(new Option(i, so(i))); E.ngaycuoi.value = +cu && +cu <= n ? cu : ''; }
  veGan();
};
const hanCuoi = () => { const t = E.thangcuoi.value; if (!t || t === 'muon') return null; const [y, m] = t.split('-').map(Number); return E.ngaycuoi.value ? new Date(y, m - 1, +E.ngaycuoi.value) : new Date(y, m, 0); };
const veGan = () => { const h = hanCuoi(); $('#gan').hidden = !(h && h - homNay < 75 * 864e5 && E.nhucau.value !== 'Thuê váy'); };
const chuCuoi = () => { const t = E.thangcuoi.value; if (!t) return 'chưa chốt'; if (t === 'muon') return 'hơn hai năm nữa'; const [y, m] = t.split('-'); return (E.ngaycuoi.value ? +E.ngaycuoi.value + '/' : 'tháng ') + +m + '/' + y; };
E.thangcuoi.addEventListener('change', veNgayCuoi); E.ngaycuoi.addEventListener('change', veGan);

/* ---------- đi cùng ai: một mình thì bỏ các ô khác ---------- */
$$('[name=cung]').forEach((i) => i.addEventListener('change', () => { if (i.checked) $$('[name=cung]').forEach((x) => { if (x !== i && (i.value === 'Một mình' || x.value === 'Một mình')) x.checked = false; }); }));

/* ---------- nháp ---------- */
let k = 0;
const maMoi = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
let ma = maMoi(); // gửi lại cùng một lịch thì Sheet cập nhật dòng cũ, không sinh dòng trùng
const luu = () => nho.ghi(phien, 'iwb-lich2', { ma, ngayThu, o: [...new FormData(f)] });
const nhap = nho.doc(phien, 'iwb-lich2');
if (nhap) {
  if (nhap.ma) ma = nhap.ma;
  if (nhap.ngayThu && nhap.ngayThu >= iso(mai) && !nghi.includes(nhap.ngayThu)) { ngayThu = nhap.ngayThu; trang = Math.min(TRANG_CUOI, Math.floor(Math.round((tuIso(ngayThu) - dauTuan) / 864e5) / 28)); }
  const o = nhap.o || [], ngayC = (o.find(([n]) => n === 'ngaycuoi') || [])[1];
  o.forEach(([n, v]) => { if (n === 'cung') { const i = $$('[name=cung]').find((x) => x.value === v); if (i) i.checked = true; } else if (E[n]) E[n].value = v; });
  veNgayCuoi(); if (ngayC) { E.ngaycuoi.value = ngayC; }
}
f.addEventListener('input', () => { luu(); veGan(); });
f.addEventListener('change', (e) => { luu(); const o = e.target.closest('.o[id]'); if (o) bao(o.id.slice(2), ''); });

/* ---------- kiểm tra ---------- */
const bao = (id, chu) => { const p = $('#o-' + id + ' > .loi-nhap'); if (p) p.textContent = chu; const i = $('#' + id); if (i && i.matches('input')) i.setAttribute('aria-invalid', !!chu); return !chu; };
const soDt = () => { let s = E.sdt.value.replace(/[^\d+]/g, ''); if (s.startsWith('+84')) s = '0' + s.slice(3).replace(/^0/, ''); else if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); return s; };
const kiem = (n) => {
  const loi = [];
  const xet = (id, sai, chu) => { bao(id, sai ? chu : ''); if (sai) loi.push(id); };
  if (n === 0) xet('nhucau', !E.nhucau.value, 'Bạn chọn giúp một mục nhé.');
  if (n === 1) {
    xet('ngaythu', !ngayThu, 'Bạn chọn giúp ngày muốn đến thử nhé.');
    xet('buoi', !E.buoi.value, 'Bạn chọn giúp buổi tiện nhất nhé.');
    const h = hanCuoi(); xet('cuoi', !!(h && ngayThu && h < tuIso(ngayThu)), 'Ngày cưới đang trước ngày thử, bạn xem lại giúp nhé.');
  }
  if (n === 2) {
    xet('ten', !E.ten.value.trim(), 'Bạn cho team xin tên nhé.');
    const s = soDt(); xet('sdt', !(/^0\d{9}$/.test(s) || /^\+\d{8,15}$/.test(s)), 'Số này chưa đúng. Số Việt Nam có 10 số, số nước ngoài bắt đầu bằng dấu +.');
  }
  if (loi.length) { const o = $('#o-' + loi[0]); o.scrollIntoView({ block: 'center' }); const i = $('input:not([type=radio]),[type=radio],button:not(:disabled),select', o); if (i) i.focus({ preventScroll: true }); }
  return !loi.length;
};

/* ---------- đi qua ba bước ---------- */
const buoc = $$('fieldset', f);
const gomLai = (dl, sua) => {
  dl.textContent = '';
  [['Nhu cầu', E.nhucau.value, 0], ['Váy', chon.map(tenVay).join(', ') || 'nhờ team chọn', 0], ['Đến thử', docNgay(ngayThu) + ', ' + E.buoi.value.toLowerCase(), 1], ['Ngày cưới', chuCuoi(), 1]].forEach(([a, b, n]) => {
    const d = tao('div'); d.append(tao('dt', a), tao('dd', b));
    if (sua) { const s = tao('button', 'Sửa'); s.type = 'button'; s.setAttribute('aria-label', 'Sửa ' + a.toLowerCase()); s.onclick = () => den(n); d.append(s); }
    dl.append(d);
  });
};
const den = (n, dau) => {
  k = n; buoc.forEach((b, j) => { b.hidden = j !== n; });
  $('.chi-may i').style.width = [33.33, 66.66, 100][n] + '%'; $('#buoc').textContent = 'Bước ' + (n + 1) + ' trên 3';
  $('#ve').hidden = !n; $('#di').textContent = n === 2 ? 'Gửi lịch hẹn' : 'Tiếp tục';
  if (n === 1) { veLich(); veGan(); } if (n === 2) gomLai($('#gom'), true);
  if (!dau) { $('#tien').scrollIntoView({ block: 'start' }); $('legend', buoc[n]).focus({ preventScroll: true }); }
};
$('#ve').onclick = () => den(k - 1);

/* ---------- gửi ---------- */
const gui = async (d) => {
  if (!C.nhanLich) return false;
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try { const r = await fetch(C.nhanLich, { method: 'POST', body: JSON.stringify(d), signal: c.signal }); return r.ok && (await r.json()).ok === true; } catch { return false; } finally { clearTimeout(t); }
};
const chep = (chu) => { // chép ngay trong lúc bấm, để trình duyệt điện thoại không chặn
  const t = tao('textarea', chu); t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.append(t);
  t.select(); t.setSelectionRange(0, chu.length); let ok = false; try { ok = document.execCommand('copy'); } catch {} t.remove();
  return ok ? Promise.resolve(true) : navigator.clipboard ? navigator.clipboard.writeText(chu).then(() => true, () => false) : Promise.resolve(false);
};
f.addEventListener('submit', async (ev) => {
  ev.preventDefault(); if (!kiem(k)) return; if (k < 2) return den(k + 1);
  const ten = E.ten.value.trim(), cung = $$('[name=cung]:checked').map((i) => i.value).join(', '), ns = E.ngansach ? E.ngansach.value : '';
  const thietKe = phac ? taPhac(phac) + (phac.ke ? ' Câu chuyện: ' + phac.ke : '') : '';
  const d = { ten, sdt: soDt(), nhucau: E.nhucau.value, vay: chon.map(tenVay).join(', ') || 'nhờ team chọn', ngaythu: ngayThu, buoi: E.buoi.value, ngaycuoi: chuCuoi(), cung, ngansach: ns, ghichu: E.ghichu.value.trim(), thietke: thietKe, nguon, ma };
  const chu = ['ĐẶT LỊCH THỬ VÁY IN WHITE', 'Tên: ' + ten, 'Số điện thoại: ' + d.sdt, 'Nhu cầu: ' + d.nhucau, 'Váy: ' + d.vay, 'Đến thử: ' + docNgay(ngayThu) + ', ' + d.buoi.toLowerCase(), 'Ngày cưới: ' + d.ngaycuoi, cung && 'Đi cùng: ' + cung, ns && 'Ngân sách: ' + ns, d.ghichu && 'Ghi chú: ' + d.ghichu, thietKe && 'Bản thiết kế: ' + thietKe].filter(Boolean).join('\n');
  const g = $('#di'); g.disabled = true; g.textContent = 'Đang gửi'; const xong = await gui(d); g.disabled = false; g.textContent = 'Gửi lịch hẹn';
  f.hidden = $('#tien').hidden = $('.mo-dl').hidden = true; $('#xong').hidden = !xong; $('#zalo').hidden = xong;
  if (xong) { nho.ghi(phien, 'iwb-lich2', null); ma = maMoi(); $('#xong h2').textContent = ten + ' ơi, In White nhận được lịch rồi.'; gomLai($('#xong .gom'), false); }
  else {
    $('#loi-zalo').textContent = (C.nhanLich ? 'Mạng đang trục trặc nên lịch chưa gửi được. ' : 'Lịch chưa được gửi đi. ') + 'Bấm nút dưới, Zalo của In White mở ra, bạn dán vào ô chat rồi gửi là xong.';
    $('#tomtat').textContent = chu; $('#da-chep').textContent = '';
    $('#qua-sms').href = 'sms:+84588996886?&body=' + encodeURIComponent(chu); $('#qua-wa').href = 'https://wa.me/84588996886?text=' + encodeURIComponent(chu);
  }
  scrollTo(0, 0); $((xong ? '#xong' : '#zalo') + ' h2').focus({ preventScroll: true });
});
$('#mo-zalo').addEventListener('click', () => { chep($('#tomtat').textContent).then((ok) => { $('#da-chep').textContent = ok ? 'Đã copy. Trong Zalo, bấm giữ ô chat rồi chọn Dán.' : 'Máy không cho copy tự động. Bạn bấm giữ phần chữ dưới đây để copy nhé.'; }); });
$('#sua').onclick = () => { f.hidden = $('#tien').hidden = $('.mo-dl').hidden = false; $('#zalo').hidden = true; den(2); };

/* ---------- câu hỏi chỉ hiện khi anh đã điền trong noi-dung.js ---------- */
[['guiXe', 'Gửi xe ở đâu?'], ['thoiLuong', 'Một buổi thử mất bao lâu?'], ['phiThu', 'Thử váy có mất phí không?']].forEach(([key, hoi]) => { if (!C[key]) return; const d = tao('details', null, 'x'); d.append(tao('summary', hoi), tao('div', C[key])); $('#hoi').prepend(d); });

veVay(); den(0, true);
})();
