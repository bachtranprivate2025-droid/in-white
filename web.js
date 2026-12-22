(() => {
document.documentElement.classList.add('js');
const C = window.IWB || {}, VAY = window.IWB_VAY || [], R = document.documentElement.dataset.goc || '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ten = (s) => (C.ten && C.ten[s]) || (VAY.find((v) => v.s === s) || {}).t || s;
const gia = (s, k) => ((C.gia && C.gia[s]) || {})[k] || C.giaChung || '';

// tên và giá lấy từ noi-dung.js
$$('[data-ten]').forEach((e) => { const cu = e.textContent, moi = ten(e.dataset.ten); if (cu !== moi) { e.textContent = moi; if (e.tagName === 'H1') document.title = document.title.replace(cu, moi); } });
$$('[data-gia]').forEach((e) => { const [s, k] = e.dataset.gia.split(':'); e.textContent = 'từ ' + gia(s, k); });

// danh sách váy muốn thử, nhớ trên máy của khách
const doc = () => { try { return JSON.parse(localStorage.getItem('iwb-vay') || '[]').filter((s) => VAY.some((v) => v.s === s)); } catch { return []; } };
let chon = doc();
const ve = () => {
  $$('[data-chon]').forEach((b) => { const co = chon.includes(b.dataset.chon); b.setAttribute('aria-pressed', co); const l = $('.nhan', b); if (l) l.textContent = co ? 'Đã thêm vào danh sách thử' : 'Thêm vào danh sách thử'; });
  $$('.chon').forEach((e) => { e.hidden = !chon.length; e.textContent = 'Muốn thử (' + chon.length + ')'; });
  veChon();
};
const doi = (s) => { chon = chon.includes(s) ? chon.filter((x) => x !== s) : [...chon, s]; try { localStorage.setItem('iwb-vay', JSON.stringify(chon)); } catch {} ve(); };
$$('[data-chon]').forEach((b) => b.addEventListener('click', () => doi(b.dataset.chon)));

// lọc bộ sưu tập
const loc = { bst: '', dang: '' };
$$('.loc .chip').forEach((b) => b.addEventListener('click', () => {
  loc[b.dataset.k] = b.dataset.v;
  $$('.loc .chip').forEach((x) => x.setAttribute('aria-pressed', loc[x.dataset.k] === x.dataset.v));
  let n = 0;
  $$('.the[data-bst]').forEach((t) => { const ok = (!loc.bst || t.dataset.bst === loc.bst) && (!loc.dang || t.dataset.dang === loc.dang); t.hidden = !ok; n += ok; });
  $('#dem').textContent = n ? n + ' thiết kế' : 'Chưa có mẫu khớp. Bạn thử bỏ bớt một bộ lọc nhé.';
}));

// thuê hay may đo
$$('.kieu .chip').forEach((b) => b.addEventListener('click', () => {
  $$('.kieu .chip').forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('[data-kieu]').forEach((d) => { d.hidden = d.dataset.kieu !== b.dataset.v; });
}));

// ảnh thêm từ noi-dung.js
const slug = ((location.pathname.match(/vay\/([\w-]+)/) || [])[1]), them = (C.anhThem || {})[slug] || [];
if ($('.bo')) them.forEach((a, k) => { const b = document.createElement('button'), m = new Image(); b.type = 'button'; b.dataset.to = m.src = R + a; b.style.aspectRatio = '4/5'; m.alt = ten(slug) + ', ảnh mới ' + (k + 1); b.setAttribute('aria-label', 'Phóng to ảnh mới ' + (k + 1)); b.append(m); $('.bo').append(b); });

// nét chì thành váy thật
$$('.keo').forEach((h) => {
  const n = $('input', h); let tay = false;
  const dat = (v) => h.style.setProperty('--x', v + '%');
  n.addEventListener('input', () => { tay = true; dat(n.value); });
  h.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; tay = true; const r = h.getBoundingClientRect(), v = Math.round((e.clientX - r.left) / r.width * 100); n.value = v; dat(v); });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let t0; const chay = (t) => { if (tay) return; t0 ??= t; const p = Math.min(1, (t - t0) / 2600), e = 1 - Math.pow(1 - p, 3); dat(100 - 48 * e); if (p < 1) requestAnimationFrame(chay); }; requestAnimationFrame(chay);
});

// sương tan
const suong = $$('.suong');
if (suong.length) { const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tan'); o.unobserve(e.target); } }), { threshold: .35 }); suong.forEach((x) => o.observe(x)); }

// sợi chỉ chạy theo trang
const soi = $('.soi path');
if (soi && !matchMedia('(prefers-reduced-motion: reduce)').matches) { soi.setAttribute('pathLength', 1); soi.style.strokeDasharray = 1; const k = $('.khuc'), keo = () => { const r = k.getBoundingClientRect(); soi.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height)); }; addEventListener('scroll', keo, { passive: true }); addEventListener('resize', keo); keo(); }

// bảng thiết kế của khách
const DANG = { xoe: 'Xòe', om: 'Ôm', suong: 'Suông', phong: 'Phồng', ngan: 'Ngắn' };
const docPhac = () => { try { const p = JSON.parse(localStorage.getItem('iwb-phac')); return p && DANG[p.dang] ? { dang: p.dang, lieu: [].concat(p.lieu || []).map(String), lung: String(p.lung || ''), chu: String(p.chu || ''), ke: String(p.ke || '') } : null; } catch { return null; } };
const taPhac = (p) => ['Dáng ' + DANG[p.dang].toLowerCase(), p.lieu.length && p.lieu.join(', ').toLowerCase(), p.lung && p.lung.toLowerCase(), p.chu && 'thêu “' + p.chu + '”'].filter(Boolean).join(', ') + '.';
let phac = docPhac();
const gh = $('#ghep');
if (gh) {
  if (phac) { gh.ke.value = phac.ke; gh.chu.value = phac.chu; $$('input[type=radio],input[type=checkbox]', gh).forEach((i) => { i.checked = i.name === 'dang' ? i.value === phac.dang : i.name === 'lieu' ? phac.lieu.includes(i.value) : i.value === phac.lung; }); }
  const lay = () => { const h = location.hash.slice(1); if (!DANG[h]) return false; $('[name=dang][value=' + h + ']', gh).checked = true; return true; };
  const veG = (e) => {
    const l = $$('[name=lieu]:checked', gh); if (l.length > 2 && e) { l.find((x) => x !== e.target).checked = false; }
    const lieu = $$('[name=lieu]:checked', gh), lung = $('[name=lung]:checked', gh);
    phac = { dang: $('[name=dang]:checked', gh).value, lieu: lieu.map((x) => x.value), lung: lung ? lung.value : '', chu: gh.chu.value.trim(), ke: gh.ke.value.trim() };
    $('#g-ve').src = 'anh/ve-' + phac.dang + '.webp'; $('#g-ke').textContent = phac.ke ? '“' + phac.ke + '”' : 'Câu chuyện của bạn sẽ nằm ở đây.'; $('#g-ke').style.opacity = phac.ke ? 1 : .55;
    $('#g-chu').textContent = phac.chu; $('#g-tom').textContent = taPhac(phac);
    const m = $('#g-mau'); m.textContent = ''; [...lieu, lung].filter(Boolean).forEach((x) => { const f = document.createElement('figure'), i = new Image(), c = document.createElement('figcaption'); i.src = x.dataset.anh; i.alt = ''; c.textContent = x.value; f.append(i, c); m.append(f); });
    if (e || co) try { localStorage.setItem('iwb-phac', JSON.stringify(phac)); } catch {}
  };
  let co = !!docPhac(); if (lay()) { co = true; requestAnimationFrame(() => $('#ban').scrollIntoView()); }
  gh.addEventListener('input', veG); addEventListener('hashchange', () => { if (lay()) { co = true; veG(); $('#ban').scrollIntoView(); } });
  $('#mang').addEventListener('click', () => { co = true; veG(); }); veG();
}

// phóng ảnh
const anh = $$('[data-to]');
if (anh.length) {
  const d = document.createElement('dialog'); d.className = 'to';
  d.innerHTML = '<img alt=""><button class="truoc" aria-label="Ảnh trước">‹</button><button class="sau" aria-label="Ảnh sau">›</button><button class="dong">Đóng</button>';
  document.body.append(d); let i = 0;
  const xem = (k) => { i = (k + anh.length) % anh.length; const m = $('img', d); m.src = anh[i].dataset.to; m.alt = $('img', anh[i]).alt; };
  anh.forEach((b, k) => b.addEventListener('click', () => { xem(k); d.showModal(); }));
  $('.truoc', d).onclick = () => xem(i - 1); $('.sau', d).onclick = () => xem(i + 1); $('.dong', d).onclick = () => d.close();
  $('img', d).onclick = () => d.close();
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') xem(i - 1); if (e.key === 'ArrowRight') xem(i + 1); });
}

// clip: chỉ chạy khi nhìn thấy, có nút dừng
const it = matchMedia('(prefers-reduced-motion: reduce)');
$$('.phim .v, .kho .v, .phim2 .v').forEach((h) => {
  const v = $('video', h), b = $('.dung', h); let tay = it.matches;
  const ghi = () => { if (b) b.textContent = v.paused ? 'Xem clip' : 'Dừng clip'; };
  v.addEventListener('play', ghi); v.addEventListener('pause', ghi); ghi();
  if (b) b.addEventListener('click', () => { if (v.paused) { tay = false; v.play().catch(() => {}); } else { tay = true; v.pause(); } });
  new IntersectionObserver((es) => es.forEach((e) => { if (tay) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }), { threshold: .3 }).observe(h);
});

// dây đan siết dần khi cuộn
const dan = $('.dan'), net = $$('.net path');
if (dan && net.length && !it.matches) {
  net.forEach((p) => { p.setAttribute('pathLength', 1); p.style.strokeDasharray = 1; });
  const keo = () => { const r = dan.getBoundingClientRect(), t = Math.min(1, Math.max(0, (innerHeight * .82 - r.top) / r.height)); net.forEach((p, k) => { const a = k < 3 ? 0 : .8, z = k < 3 ? .82 : 1; p.style.strokeDashoffset = 1 - Math.min(1, Math.max(0, (t - a) / (z - a))); }); };
  addEventListener('scroll', keo, { passive: true }); addEventListener('resize', keo); keo();
}

// đặt lịch
const f = $('#dat');
function veChon() {
  const h = $('#dachon'); if (!h) return; h.textContent = '';
  chon.forEach((s) => { const v = VAY.find((x) => x.s === s), o = document.createElement('div'), m = new Image(), t = document.createElement('span'), b = document.createElement('button'); m.src = R + 'anh/' + v.a + '-s.webp'; m.alt = ''; t.textContent = ten(s); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Bỏ ' + ten(s)); b.onclick = () => doi(s); o.append(m, t, b); h.append(o); });
  const sl = $('#themvay'); sl.textContent = ''; sl.append(new Option(chon.length ? 'Thêm một váy nữa' : 'Chọn váy bạn thích', ''));
  VAY.filter((v) => !chon.includes(v.s)).forEach((v) => sl.append(new Option(ten(v.s) + ', ' + v.b, v.s)));
}
if (f) {
  const hp = $('#phac'); if (phac) { const i = new Image(); i.src = 'anh/ve-' + phac.dang + '.webp'; i.alt = 'Phác thảo dáng váy'; $('div', hp).append(i); $('p', hp).textContent = 'Bản thiết kế của bạn: ' + taPhac(phac); hp.hidden = false; $('button', hp).onclick = () => { phac = null; try { localStorage.removeItem('iwb-phac'); } catch {} hp.hidden = true; }; }
  const buoc = $$('fieldset', f); let k = 0;
  const h = location.hash.slice(1); if (VAY.some((v) => v.s === h) && !chon.includes(h)) doi(h);
  const luu = () => { try { sessionStorage.setItem('iwb-lich', JSON.stringify([...new FormData(f)])); } catch {} };
  try { (JSON.parse(sessionStorage.getItem('iwb-lich') || '[]')).forEach(([n, v]) => { const e = f.elements[n]; if (e) e.value = v; }); } catch {}
  f.addEventListener('input', luu);
  const nay = new Date(), iso = new Date(nay - nay.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  f.elements.ngaycuoi.min = iso; f.elements.ngaythu.min = iso;
  $('#themvay').addEventListener('change', (e) => e.target.value && doi(e.target.value));
  const den = (n) => { k = n; buoc.forEach((b, j) => { b.hidden = j !== n; }); $('.thanh i').style.width = [33, 66, 90][n] + '%'; $('#buoc').textContent = 'Bước ' + (n + 1) + ' trên 3'; if (n) $('legend', buoc[n]).focus({ preventScroll: true }); };
  const ngay = (s) => s ? s.split('-').reverse().join('/') : 'chưa chốt';
  const dung = () => {
    const e = f.elements, sai = $('.loi-nhap', buoc[k]); let l = '';
    if (k === 1 && !e.ngaythu.value) l = 'Bạn chọn giúp ngày muốn đến thử nhé.';
    else if (k === 1 && e.ngaythu.value < iso) l = 'Ngày thử đã qua rồi, bạn chọn ngày khác nhé.';
    else if (k === 1 && e.ngaycuoi.value && e.ngaycuoi.value < e.ngaythu.value) l = 'Ngày thử đang sau ngày cưới, bạn xem lại giúp nhé.';
    else if (k === 2 && !e.ten.value.trim()) l = 'Bạn cho team xin tên nhé.';
    else if (k === 2 && e.sdt.value.replace(/\D/g, '').length < 9) l = 'Số điện thoại chưa đủ số, bạn kiểm tra lại nhé.';
    if (sai) sai.textContent = l; return !l;
  };
  $$('[data-toi]', f).forEach((b) => b.addEventListener('click', () => { if (+b.dataset.toi < k || dung()) den(+b.dataset.toi); }));
  den(0);
  f.addEventListener('submit', async (ev) => {
    ev.preventDefault(); if (k < 2) { if (dung()) den(k + 1); return; } if (!dung()) return;
    const e = f.elements, d = { nhucau: e.nhucau.value, ngaycuoi: ngay(e.ngaycuoi.value), ngaythu: ngay(e.ngaythu.value), buoi: e.buoi.value, vay: chon.map(ten).join(', ') || 'nhờ team chọn', ten: e.ten.value.trim(), sdt: e.sdt.value.trim(), ghichu: [e.ghichu.value.trim(), phac && 'Bản thiết kế: ' + taPhac(phac) + (phac.ke ? ' Câu chuyện: ' + phac.ke : '')].filter(Boolean).join(' | ') };
    const chu = 'ĐẶT LỊCH THỬ VÁY IN WHITE\nTên: ' + d.ten + '\nSố điện thoại: ' + d.sdt + '\nNhu cầu: ' + d.nhucau + '\nNgày cưới: ' + d.ngaycuoi + '\nMuốn thử: ' + d.ngaythu + ', ' + d.buoi + '\nVáy: ' + d.vay + (d.ghichu ? '\nGhi chú: ' + d.ghichu : '');
    let xong = false; const g = $('#gui'); g.disabled = true; g.textContent = 'Đang gửi';
    if (C.nhanLich) { try { const r = await fetch(C.nhanLich, { method: 'POST', body: JSON.stringify(d) }); xong = r.ok && (await r.json()).ok === true; } catch {} }
    g.disabled = false; g.textContent = 'Gửi lịch hẹn';
    f.hidden = true; $('#tiendo').hidden = true; $('#xong').hidden = !xong; $('#zalo').hidden = xong; $('.tomtat').textContent = chu;
    if (xong) { try { sessionStorage.removeItem('iwb-lich'); } catch {} }
    $(xong ? '#xong h2' : '#zalo h2').focus();
  });
  $('#chep').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText($('.tomtat').textContent); e.target.textContent = 'Đã copy, giờ dán vào Zalo'; } catch { const r = document.createRange(); r.selectNodeContents($('.tomtat')); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = 'Bấm giữ phần đã bôi để copy'; } });
  $('#sua').addEventListener('click', () => { f.hidden = false; $('#tiendo').hidden = false; $('#zalo').hidden = true; den(0); });
}
ve();
})();
