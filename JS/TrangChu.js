(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Bộ dịch giao diện (chỉ vi / en) ---------- */
  const SUPPORTED = ['vi', 'en'];
  let lCur = 'vi';
  try {
    const saved = localStorage.getItem('lang');
    if (SUPPORTED.includes(saved)) lCur = saved; // bỏ qua giá trị cũ như fr, ru...
  } catch (e) {}

  const ROWS = [ // [vi, en]
    ['Thời sự','News'],
    ['Thế giới','World'],
    ['Kinh doanh','Business'],
    ['Văn hóa','Culture'],
    ['Đời sống','Lifestyle'],
    ['Ý kiến','Opinion'],
    ['Video','Video'],
    ['Giải trí','Entertainment'],
    ['Trò chơi','Games'],
    ['Ẩm thực','Food'],
    ['Thể thao','Sports'],
    ['Công nghệ','Technology'],
    ['Sức khỏe','Health'],
    ['Du lịch','Travel'],
    ['Giáo dục','Education'],
    ['Điều tra của Star Paper','Star Paper Investigation'],
    ['Tin mới','Latest news'],
    ['Đọc nhiều nhất','Most read'],
    ['Đăng nhập','Log in'],
    ['Báo in hôm nay','Today’s paper'],
    ['Chọn ngôn ngữ','Choose language'],
    ['Giới thiệu','About us'],
    ['Liên hệ','Contact'],
    ['Tuyển dụng','Careers'],
    ['Chuyên mục','Sections'],
    ['Về chúng tôi','About'],
    ['Mật khẩu','Password'],
    ['Tìm kiếm bài viết…','Search articles…'],
    ['Không tìm thấy bài viết phù hợp.','No matching articles found.'],
    ['Tin tức mỗi ngày, trung thực và rõ ràng.','Daily news, honest and clear.'],
    ['© 2026 Star Paper. Bài tập môn Lập trình Web.','© 2026 Star Paper. Web programming course project.'],
    ['Chức năng này đang được phát triển.','This feature is under development.'],
    ['Đã bật giao diện tối','Dark mode on'],
    ['Đã bật giao diện sáng','Light mode on'],
    ['Vui lòng nhập email hợp lệ.','Please enter a valid email.'],
    ['Mật khẩu cần ít nhất 6 ký tự.','Password must be at least 6 characters.'],
    ['Trang chủ','Home'],
    ['Tin liên quan','Related stories'],
    ['Sao chép liên kết','Copy link'],
    ['In bài','Print'],
    ['Đã sao chép liên kết.','Link copied.'],
    ['Không tìm thấy bài viết.','Article not found.'],
    ['Quay lại trang chủ','Back to home'],
    ['Bởi','By'],
    ['Tin nóng','Breaking'],
    ['Điều tra','Investigation'],
    ['Tin tức','News'],
    ['Dữ liệu hợp lệ. Chức năng đăng nhập sẽ làm ở bước sau.','Valid data. Login will be built in a later step.'],
    ['Ảnh trong tuần','Photos of the week'],
    ['Lễ hội đèn lồng trở lại phố cổ','Lantern festival returns to the Old Quarter'],
    ['Cung đường mùa đông miền Bắc','Winter routes across the North'],
    ['Nồi phở nóng ngày lạnh','A hot bowl of phở on a cold day'],
    ['Làng gốm tìm hướng đi mới','A pottery village finds a new path'],
    ['Star Paper đưa tin về thời sự, kinh tế, văn hóa và đời sống. Mọi thông tin đều được kiểm chứng trước khi đăng.','Star Paper covers news, business, culture and daily life. Every story is fact-checked before publication.'],
    ['Theo dõi chúng tôi','Follow us'],
    ['Về Star Paper','About Star Paper'],
    ['Ban biên tập','Editorial board'],
    ['Quảng cáo','Advertising'],
    ['Chính sách bảo mật','Privacy policy'],
    ['Nhận bản tin mỗi sáng','Get the morning briefing'],
    ['Điểm tin nổi bật trong ngày, gửi vào hộp thư của bạn lúc 6:30.','The day’s top stories, delivered to your inbox at 6:30 a.m.'],
    ['Email của bạn','Your email'],
    ['Đăng ký','Subscribe'],
    ['Cảm ơn bạn đã đăng ký bản tin!','Thanks for subscribing!'],
    ['Tòa soạn','Newsroom'],
    ['Số 1 phố Báo Chí, quận Hoàn Kiếm, Hà Nội','No. 1 Bao Chi Street, Hoan Kiem District, Hanoi'],
    ['Đường dây nóng','Hotline'],
    ['Giờ làm việc','Office hours'],
    ['Thứ Hai – Thứ Sáu, 8:00 – 17:30','Monday – Friday, 8:00 a.m. – 5:30 p.m.'],
    ['Ít nhất 6 ký tự','At least 6 characters'],
    ['ban@example.com','you@example.com']
  ];
  const PHRASES = [
    ['phút đọc','min read'],
    ['bình luận','comments'],
    ['kết quả','results']
  ];

  function tr(s) {
    if (lCur !== 'en') return s;
    const t = s.trim();
    const row = ROWS.find(r => r[0] === t);
    if (row) return s.replace(t, row[1]);
    return PHRASES.reduce((out, r) => out.split(r[0]).join(r[1]), s);
  }

  const orig = new WeakMap();
  function translatePage() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: n => n.parentElement.closest('script,#langList,#toast') || !n.nodeValue.trim()
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    let n;
    while ((n = w.nextNode())) {
      if (!orig.has(n)) orig.set(n, n.nodeValue);
      n.nodeValue = tr(orig.get(n));
    }
    $$('[placeholder]').forEach(el => {
      el.dataset.vi = el.dataset.vi || el.getAttribute('placeholder');
      el.placeholder = tr(el.dataset.vi);
    });

    const loc = lCur === 'en' ? 'en-US' : 'vi-VN';
    const ad = $('#artDate');
    if (ad) ad.textContent = new Date(+ad.dataset.ts).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
    const todayOpts = lCur === 'en'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' };
    $('#today').textContent = new Date().toLocaleDateString(loc, todayOpts);
  }

  /* ---------- Thông báo (toast) ---------- */
  const toast = $('#toast');
  let toastTimer;
  function showToast(msg) {
    toast.textContent = tr(msg);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  window.showToast = showToast;

  /* Các liên kết chưa có trang: chỉ hiện thông báo */
  $$('a[data-soon]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      showToast('Chức năng này đang được phát triển.');
    })
  );


  /* ---------- Chuyển giao diện sáng/tối + LocalStorage ---------- */
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem('theme');
    if (saved) root.dataset.theme = saved;
  } catch (e) {}
  $('#themeToggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
    showToast(next === 'dark' ? 'Đã bật giao diện tối' : 'Đã bật giao diện sáng');
  });

  /* ---------- Menu trên điện thoại (hiện/ẩn nội dung) ---------- */
  $('#menuToggle').addEventListener('click', () => $('#mainNav').classList.toggle('open'));

  /* ---------- Trình chiếu ảnh tự động ---------- */
  const slides = $$('.slide');
  if (slides.length) {
    const dots = $('#dots');
    let cur = 0, timer;
    slides.forEach((_, i) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Slide ' + (i + 1));
      b.addEventListener('click', () => { go(i); restart(); });
      dots.appendChild(b);
    });
    function go(i) {
      cur = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === cur));
      $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === cur));
    }
    function restart() { clearInterval(timer); timer = setInterval(() => go(cur + 1), 5000); }
    $('.prev').addEventListener('click', () => { go(cur - 1); restart(); });
    $('.next').addEventListener('click', () => { go(cur + 1); restart(); });
    $('#slideshow').addEventListener('mouseenter', () => clearInterval(timer));
    $('#slideshow').addEventListener('mouseleave', restart);
    go(0); restart();
  }

  /* ---------- Tìm kiếm / lọc bài viết ---------- */
  const isArticle = document.body.dataset.page === 'article';
  $('#searchForm').addEventListener('submit', e => {
    e.preventDefault();
    if (isArticle) location.href = 'TrangChu.html?q=' + encodeURIComponent($('#searchInput').value.trim());
  });
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const input = $('#searchInput');
  input.addEventListener('input', () => {
    if (isArticle) return;
    const q = norm(input.value.trim());
    let found = 0;
    $$('.article').forEach(el => {
      const hit = !q || norm(el.textContent).includes(q);
      el.classList.toggle('is-hidden', !hit);
      if (hit) found++;
    });
    $('#searchCount').textContent = q ? tr(`${found} kết quả`) : '';
    $('#noResult').hidden = found > 0;
  });

  const q0 = new URLSearchParams(location.search).get('q');
  if (q0 && !isArticle) { input.value = q0; input.dispatchEvent(new Event('input')); }

  /* ---------- Chọn ngôn ngữ (Tiếng Việt / English) ---------- */
  const languages = [
    { code: 'vi', name: 'Tiếng Việt' },
    { code: 'en', name: 'English' }
  ];
  const lBtn = $('#langBtn'), lMenu = $('#langMenu'), lList = $('#langList');
  function renderLang() {
    const cur = languages.find(l => l.code === lCur) || languages[0];
    $('#langLabel').textContent = cur.name;
    document.documentElement.lang = cur.code;
    translatePage();
    $$('button', lList).forEach(b => b.classList.toggle('on', b.dataset.code === cur.code));
  }
  languages.forEach(l => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = l.name;
    b.dataset.code = l.code;
    b.addEventListener('click', () => {
      lCur = l.code;
      try { localStorage.setItem('lang', l.code); } catch (e) {}
      renderLang();
      toggleLang(false);
      showToast(l.name);
    });
    li.appendChild(b);
    lList.appendChild(li);
  });
  function toggleLang(open) {
    lMenu.hidden = !open;
    lBtn.setAttribute('aria-expanded', open);
  }
  lBtn.addEventListener('click', () => toggleLang(lMenu.hidden));
  document.addEventListener('click', e => { if (!$('#lang').contains(e.target)) toggleLang(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggleLang(false); });
  renderLang();

  /* ---------- Đăng nhập: hộp thoại + kiểm tra dữ liệu biểu mẫu ---------- */
  const modal = $('#loginModal'), form = $('#loginForm');
  const open = () => { modal.hidden = false; $('#email').focus(); };
  const close = () => { modal.hidden = true; };
  $('#openLogin').addEventListener('click', open);
  $('#closeLogin').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email').value.trim();
    const pass = $('#password').value;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const passOk = pass.length >= 6;
    $('#emailErr').textContent = emailOk ? '' : tr('Vui lòng nhập email hợp lệ.');
    $('#passErr').textContent = passOk ? '' : tr('Mật khẩu cần ít nhất 6 ký tự.');
    if (emailOk && passOk) {
      form.reset();
      close();
      showToast('Dữ liệu hợp lệ. Chức năng đăng nhập sẽ làm ở bước sau.');
    }
  });
  /* ---------- Đăng ký bản tin ở chân trang ---------- */
  const nlForm = $('#newsletterForm');
  if (nlForm) {
    nlForm.addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#nlEmail').value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      $('#nlErr').textContent = ok ? '' : tr('Vui lòng nhập email hợp lệ.');
      if (ok) {
        nlForm.reset();
        showToast('Cảm ơn bạn đã đăng ký bản tin!');
      }
    });
  }
})();