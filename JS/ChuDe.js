/* Trang chủ đề: ?m=Chuyên mục (danh sách mục nhỏ + bài nổi bật)
   hoặc ?m=Chuyên mục&s=Mục nhỏ (bài của mục nhỏ + chủ đề khác) */
(function () {
  'use strict';
  const list = window.ARTICLES || [];
  const root = document.getElementById('topicRoot');
  const params = new URLSearchParams(location.search);
  const m = params.get('m');
  const s = params.get('s');
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = Object.fromEntries(list.map(a => [a.id, a]));
  const link = a => 'BaiViet.html?id=' + a.id;
  const photo = (a, w, h) =>
    `<img src="https://picsum.photos/seed/starpaper-${a.id}/${w}/${h}" width="${w}" height="${h}" alt="" decoding="async" loading="lazy" onerror="this.style.display='none'">`;

  /* pool = bài chung của chuyên mục; subs = bài của từng mục nhỏ (số N = bai-N) */
  const TOPICS = {
    'Thời sự': { pool: [1, 4, 5, 27, 28, 25], subs: {
      'Pháp luật': [4, 25], 'Dân sinh': [5, 29, 33], 'Lao động - Việc làm': [39, 9], 'Quyền được biết': [4, 8],
      'Phóng sự / Điều tra': [8, 1], 'Quốc phòng': [4, 19], 'Chống tin giả': [27], 'Thành tựu y khoa': [16, 35] } },
    'Thế giới': { pool: [7, 19, 8], subs: {
      'Tin tức': [7, 19], 'Phân tích': [19, 8], 'Quân sự': [7], 'Kinh tế thế giới': [2, 19],
      'Người Việt năm châu': [30, 7], 'Chuyện lạ': [30, 26], 'Hồ sơ': [8], 'Góc nhìn': [23, 19] } },
    'Kinh doanh': { pool: [2, 9, 21, 28], subs: {
      'Chứng khoán': [28, 2], 'Doanh nghiệp': [9, 2], 'Bất động sản': [36], 'Ngân hàng': [28, 39],
      'Tài chính cá nhân': [29, 28], 'Thương mại điện tử': [21, 9], 'Khởi nghiệp': [9, 39], 'Giá vàng': [28, 8] } },
    'Văn hóa': { pool: [3, 15, 40, 22], subs: {
      'Sách': [15], 'Di sản': [3, 40], 'Mỹ thuật': [40, 3], 'Âm nhạc': [12], 'Sân khấu': [12, 3],
      'Lễ hội': [3, 22], 'Làng nghề': [40, 37], 'Điện ảnh': [12] } },
    'Đời sống': { pool: [6, 13, 16, 35, 36, 29], subs: {
      'Gia đình': [13, 35], 'Nhà đẹp': [13, 29], 'Sức khỏe': [16, 24, 35], 'Giáo dục': [18, 38],
      'Tình yêu - Hôn nhân': [6, 13], 'Thời trang': [6], 'Làm đẹp': [16, 24], 'Thú cưng': [6] } },
    'Ý kiến': { pool: [23, 14, 38, 39], subs: {
      'Bình luận': [23], 'Góc nhìn': [6, 19], 'Đối thoại': [39, 14], 'Diễn đàn': [23, 38],
      'Thư độc giả': [23, 27], 'Tranh luận': [14, 23], 'Chuyên gia': [16, 23], 'Biếm họa': [27] } },
    'Video': { pool: [3, 17, 11], subs: {
      'Thời sự': [1, 3], 'Đời sống': [6, 17], 'Giải trí': [12], 'Thể thao': [10, 20], 'Ẩm thực': [11, 22],
      'Du lịch': [17, 26], 'Clip nóng': [25, 31], 'Phóng sự video': [8, 40] } },
    'Giải trí': { pool: [12, 37, 15], subs: {
      'Phim': [12], 'Nhạc': [12, 37], 'Sao Việt': [12], 'Truyền hình': [12, 31], 'Thời trang': [6],
      'Sách': [15], 'Hậu trường': [12, 37], 'Showbiz quốc tế': [12, 19] } },
    'Trò chơi': { pool: [14, 38, 39], subs: {
      'Ô chữ': [38], 'Sudoku': [14], 'Đố vui': [27, 38], 'Game online': [14, 36], 'Esports': [20, 14],
      'Giải đố': [27], 'Cờ': [31, 20], 'Trò chơi trí tuệ': [14, 38] } },
    'Ẩm thực': { pool: [11, 22, 30, 37], subs: {
      'Công thức': [11, 22], 'Món Việt': [11, 30], 'Quán ngon': [37, 30], 'Ẩm thực thế giới': [30],
      'Bánh Tết': [22, 33], 'Cà phê - Trà': [37], 'Mẹo bếp': [13, 29], 'Đặc sản': [30, 22] } },
    'Thể thao': { pool: [10, 20, 31], subs: {
      'Bóng đá': [10, 31], 'Bóng chuyền': [20], 'Quần vợt': [31], 'Võ thuật': [31], 'Điền kinh': [31, 10],
      'Lịch thi đấu': [31], 'Kết quả': [20, 10], 'Thể thao trong nước': [10, 20] } }
  };

  const topic = TOPICS[m];
  if (!topic) {
    root.innerHTML = '<p class="no-result">Không tìm thấy bài viết.</p><p class="no-result"><a class="back" href="TrangChu.html">Quay lại trang chủ</a></p>';
    return;
  }
  const hasSub = !!(s && topic.subs[s]);
  const subKeys = Object.keys(topic.subs);

  const uniq = arr => [...new Set(arr)];
  const href = sub => 'ChuDe.html?m=' + encodeURIComponent(m) + (sub ? '&s=' + encodeURIComponent(sub) : '');

  /* Bài cần hiển thị */
  const ids = hasSub
    ? uniq([...topic.subs[s], ...topic.pool]).slice(0, Math.max(4, topic.subs[s].length))
    : topic.pool;
  const items = ids.map(n => byId['bai-' + n]).filter(Boolean);

  /* Thẻ chủ đề (mục nhỏ) */
  const subCard = k => {
    const own = topic.subs[k];
    const cover = byId['bai-' + own[0]];
    return `
      <a class="topic-card" href="${href(k)}">
        <div class="thumb ${cover ? esc(cover.art) : 'art-1'}">${cover ? photo(cover, 480, 480) : ''}</div>
        <div class="topic-card-text">
          <h3>${esc(k)}</h3>
          <p>Tin, bài phân tích và câu chuyện về ${esc(k.toLowerCase())}.</p>
          <span class="meta">${own.length} bài nổi bật</span>
        </div>
      </a>`;
  };
  const subCards = keys => `<div class="topic-cards">${keys.map(subCard).join('')}</div>`;

  /* Một bài trong danh sách */
  const row = a => `
    <section class="block article">
      <div class="block-text">
        <h4 class="section-label">${esc(a.cat)}</h4>
        <a href="${link(a)}"><h3>${esc(a.title)}</h3></a>
        ${a.desc ? `<p>${esc(a.desc)}</p>` : ''}
        <span class="meta">${esc(a.author)} · ${a.mins} phút đọc</span>
      </div>
      <div class="thumb ${esc(a.art)}">${photo(a, 720, 480)}</div>
    </section>`;

  const title = hasSub ? s : m;
  document.title = title + ' – Star Paper';

  const chips = [`<a href="${href()}" class="${!hasSub ? 'on' : ''}">Tất cả</a>`]
    .concat(subKeys.map(k => `<a href="${href(k)}" class="${k === s ? 'on' : ''}">${esc(k)}</a>`)).join('');

  const used = new Set(ids);
  const popular = list.filter(a => !used.has(+a.id.slice(4))).slice(0, 6);

  const crumbs = hasSub
    ? `<a href="${href()}">${esc(m)}</a> <span>›</span> <span>${esc(s)}</span>`
    : `<span>${esc(m)}</span>`;

  const body = hasSub
    ? `<div class="topic-list">${items.map(row).join('')}</div>
       <section class="topic-more">
         <h4 class="section-label">Chủ đề khác trong ${esc(m)}</h4>
         ${subCards(subKeys.filter(k => k !== s))}
       </section>`
    : `<section class="topic-more topic-first">
         <h4 class="section-label">Các chủ đề trong ${esc(m)}</h4>
         ${subCards(subKeys)}
       </section>
       <section class="topic-more">
         <h4 class="section-label">Bài nổi bật</h4>
         <div class="topic-list">${items.map(row).join('')}</div>
       </section>`;

  root.innerHTML = `
    <nav class="crumbs" aria-label="Đường dẫn"><a href="TrangChu.html">Trang chủ</a> <span>›</span> ${crumbs}</nav>
    <div class="layout">
      <div class="col-main topic-page">
        <h4 class="section-label">${esc(m)}</h4>
        <h1 class="a-title">${esc(title)}</h1>
        <div class="chips">${chips}</div>
        ${body}
        <p><a class="back" href="TrangChu.html">Quay lại trang chủ</a></p>
      </div>
      <aside class="sidebar">
        <section class="side-box">
          <h4 class="section-label">Đọc nhiều nhất</h4>
          <ol class="most-read">${popular.map(a => `<li><a href="${link(a)}">${esc(a.title)}</a></li>`).join('')}</ol>
        </section>
      </aside>
    </div>`;
})();