/* Trang bài viết: đọc ?id=... trên địa chỉ rồi hiển thị bài tương ứng
   - id dạng "bai-N": bài mẫu trong DuLieu.js
   - id dạng "post-...": bài do người dùng đăng (lưu trong localStorage, qua Auth.posts) */
(function () {
  'use strict';
  const list = window.ARTICLES || [];
  const root = document.getElementById('articleRoot');
  const id = new URLSearchParams(location.search).get('id');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notFound = () => {
    root.innerHTML = '<p class="no-result">Không tìm thấy bài viết.</p><p class="no-result"><a class="back" href="TrangChu.html">Quay lại trang chủ</a></p>';
  };

  let a, idx = -1, body, ts, image = '', status = 'approved';

  if (/^post-/.test(id || '')) {
    /* Bài do người dùng đăng: chỉ bài đã duyệt công khai; chủ bài và admin xem được mọi trạng thái */
    const p = window.Auth && Auth.posts.get(id);
    const me = window.Auth && Auth.current();
    const canSee = p && (p.status === 'approved' || (me && (me.role === 'admin' || me.email === p.authorEmail)));
    if (!canSee) { notFound(); return; }
    a = {
      id: p.id, cat: p.cat, title: p.title, desc: p.desc, author: p.author, art: 'art-1',
      mins: Math.max(1, Math.round(p.body.split(/\s+/).length / 200))
    };
    body = ['', ...p.body.split(/\n+/).filter(Boolean)];   // phần tử đầu bị slice(1) bỏ đi
    ts = new Date(p.reviewed || p.created).getTime();
    image = p.image || '';
    status = p.status;
  } else {
    idx = list.findIndex(x => x.id === id);
    if (idx < 0) { notFound(); return; }
    a = list[idx];
    const POOL = [
      'Theo ghi nhận của phóng viên Star Paper, vấn đề đang nhận được sự quan tâm lớn của dư luận trong những ngày gần đây. Nhiều ý kiến cho rằng cần có thêm thông tin đầy đủ trước khi đưa ra đánh giá.',
      'Các chuyên gia trong lĩnh vực nhận định, diễn biến sắp tới sẽ phụ thuộc vào nhiều yếu tố, từ điều kiện thực tế tại địa phương đến các chính sách hỗ trợ đang được xem xét.',
      'Người dân và doanh nghiệp bày tỏ mong muốn có thêm hướng dẫn cụ thể, để chủ động hơn trong kế hoạch của mình. Một số nơi đã bắt đầu triển khai thử nghiệm và ghi nhận phản hồi tích cực bước đầu.',
      'Tuy vậy, vẫn còn những băn khoăn về tính bền vững lâu dài. Các bên liên quan cho biết sẽ tiếp tục theo dõi, đánh giá và điều chỉnh khi cần thiết.',
      'Star Paper sẽ tiếp tục cập nhật thông tin về vấn đề này khi có diễn biến mới. Độc giả có thể theo dõi thêm các bài viết liên quan ở phần bên dưới.',
      'Một số số liệu ban đầu cho thấy xu hướng đáng chú ý, song các chuyên gia lưu ý cần thận trọng khi so sánh giữa các khu vực và các thời điểm khác nhau.'
    ];
    body = [a.desc, POOL[idx % 6], POOL[(idx + 2) % 6], POOL[(idx + 4) % 6], POOL[(idx + 5) % 6]].filter(Boolean);
    ts = Date.now() - (idx % 4) * 86400000;
  }
  document.title = a.title + ' – Star Paper';

  const others = list.filter(x => x.id !== a.id);
  const same = others.filter(x => x.cat === a.cat);
  const related = [...same, ...others.filter(x => x.cat !== a.cat)].slice(0, 3);
  const popular = idx >= 0 ? [...list.slice(idx + 1), ...list.slice(0, idx)].slice(0, 6) : list.slice(0, 6);
  const link = x => 'BaiViet.html?id=' + x.id;

  const notice = status !== 'approved'
    ? `<p class="no-result" style="padding:.6rem">Bài này đang ${status === 'pending' ? 'chờ duyệt' : 'bị từ chối'}, chỉ bạn và quản trị viên nhìn thấy.</p>`
    : '';

  root.innerHTML = `
    <nav class="crumbs" aria-label="Đường dẫn"><a href="TrangChu.html">Trang chủ</a> <span>›</span> <span>${esc(a.cat)}</span></nav>
    <div class="layout">
      <article class="col-main article-page">
        <h4 class="section-label">${esc(a.cat)}</h4>
        <h1 class="a-title">${esc(a.title)}</h1>
        ${a.desc ? `<p class="standfirst">${esc(a.desc)}</p>` : ''}
        <p class="byline"><span>Bởi</span> <b>${esc(a.author)}</b> · <time id="artDate" data-ts="${ts}"></time> · ${a.mins} phút đọc</p>
        ${notice}
        <div class="hero thumb ${esc(a.art)}">${image ? `<img src="${esc(image)}" alt="">` : ''}</div>
        <div class="share">
          <button type="button" class="btn-outline" id="copyLink">Sao chép liên kết</button>
          <button type="button" class="btn-outline" id="printBtn">In bài</button>
        </div>
        <div class="a-body">${body.slice(1).map(p => `<p>${esc(p)}</p>`).join('')}</div>
        <p><a class="back" href="TrangChu.html">Quay lại trang chủ</a></p>
        <section class="related">
          <h4 class="section-label">Tin liên quan</h4>
          <div class="grid-3">${related.map(r => `
            <article class="card">
              <div class="thumb ${esc(r.art)}"></div>
              <div class="card-text"><h4 class="section-label">${esc(r.cat)}</h4>
              <a href="${link(r)}"><h3>${esc(r.title)}</h3></a>
              <span class="meta">${r.mins} phút đọc</span></div>
            </article>`).join('')}
          </div>
        </section>
      </article>
      <aside class="sidebar">
        <section class="side-box">
          <h4 class="section-label">Đọc nhiều nhất</h4>
          <ol class="most-read">${popular.map(x => `<li><a href="${link(x)}">${esc(x.title)}</a></li>`).join('')}</ol>
        </section>
      </aside>
    </div>`;

  /* Thanh tiến độ đọc */
  const bar = document.getElementById('progress');
  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Sao chép liên kết / in bài */
  document.getElementById('copyLink').addEventListener('click', () => {
    const done = () => window.showToast && window.showToast('Đã sao chép liên kết.');
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done);
    else done();
  });
  document.getElementById('printBtn').addEventListener('click', () => window.print());
})();