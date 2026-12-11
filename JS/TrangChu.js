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
    ['ban@example.com','you@example.com'],
    ['Bảng điều khiển','Dashboard'],
    ['Đăng nhập thành công.','Logged in successfully.'],
    ['Đăng ký tài khoản','Sign up'],
    ['Họ và tên','Full name'],
    ['Nhập lại mật khẩu','Confirm password'],
    ['Chưa có tài khoản?','No account yet?'],
    ['Đã có tài khoản?','Already have an account?'],
    ['Vui lòng nhập họ và tên.','Please enter your full name.'],
    ['Mật khẩu nhập lại không khớp.','Passwords do not match.'],
    ['Email hoặc mật khẩu không đúng.','Incorrect email or password.'],
    ['Email này đã được đăng ký.','This email is already registered.'],
    ['Không thể lưu tài khoản.','Could not save the account.'],
    ['Thiếu file JS/TaiKhoan.js','Missing JS/TaiKhoan.js'],
    ['Bạn đọc đóng góp','Reader contributions']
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

    renderAuth(); // cập nhật nhãn icon người dùng theo ngôn ngữ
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

  /* ---------- Trạng thái đăng nhập (dữ liệu tài khoản nằm ở JS/TaiKhoan.js) ---------- */
  const NO_AUTH = { error: 'Thiếu file JS/TaiKhoan.js' };
  if (!window.Auth) console.error('Chưa nạp JS/TaiKhoan.js: hãy thêm <script src="../JS/TaiKhoan.js"></script> trước TrangChu.js');
  const Auth = window.Auth || {
    EMAIL_RE: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    current: () => null,
    login: () => ({ ok: false, ...NO_AUTH }),
    register: () => ({ ok: false, ...NO_AUTH })
  };
  const loginBtn = $('#openLogin');

  /* Nút "Đăng ký tài khoản" đặt cạnh nút Đăng nhập */
  const regBtn = document.createElement('button');
  regBtn.type = 'button';
  regBtn.id = 'openRegister';
  regBtn.className = 'btn-login btn-ghost';
  regBtn.textContent = 'Đăng ký tài khoản';
  loginBtn.before(regBtn);

  function renderAuth() {
    const user = Auth.current();
    let icon = $('#userIcon');
    loginBtn.hidden = regBtn.hidden = !!user; // đã đăng nhập: ẩn cả hai nút
    if (user) {
      if (!icon) {                            // thay bằng icon → dashboard
        icon = document.createElement('a');
        icon.id = 'userIcon';
        icon.className = 'btn-icon user-icon';
        icon.href = 'Dashboard.html';
        icon.textContent = '👤';
        regBtn.before(icon);
      }
      icon.title = user.name || user.email;
      icon.setAttribute('aria-label', tr('Bảng điều khiển') + ' – ' + user.email);
    } else if (icon) {
      icon.remove();
    }
  }
  window.addEventListener('storage', renderAuth); // đồng bộ giữa các tab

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
  renderLang(); // gọi translatePage() → renderAuth() nên icon cũng được dựng ở lần tải đầu

  /* ---------- Đăng nhập / Đăng ký: hộp thoại + kiểm tra biểu mẫu ---------- */
  const modal = $('#loginModal'), form = $('#loginForm');
  const goDashboard = () => { location.href = 'Dashboard.html'; };

  /* Đường dẫn chuyển sang đăng ký ở cuối hộp thoại đăng nhập */
  const loginSwitch = document.createElement('p');
  loginSwitch.className = 'modal-switch';
  loginSwitch.innerHTML = 'Chưa có tài khoản? <a href="#" id="toRegister">Đăng ký tài khoản</a>';
  modal.querySelector('.modal-box').appendChild(loginSwitch);

  /* Hộp thoại đăng ký (tạo bằng JS để không phải sửa HTML của từng trang) */
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal" id="registerModal" hidden>
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="regTitle">
        <button type="button" class="modal-close" id="closeRegister" aria-label="Đóng">×</button>
        <h2 id="regTitle">Đăng ký tài khoản</h2>
        <form id="registerForm" novalidate>
          <label for="regName">Họ và tên</label>
          <input type="text" id="regName" autocomplete="name">
          <small class="error" id="regNameErr"></small>
          <label for="regEmail">Email</label>
          <input type="email" id="regEmail" placeholder="ban@example.com" autocomplete="email">
          <small class="error" id="regEmailErr"></small>
          <label for="regPass">Mật khẩu</label>
          <input type="password" id="regPass" placeholder="Ít nhất 6 ký tự" autocomplete="new-password">
          <small class="error" id="regPassErr"></small>
          <label for="regPass2">Nhập lại mật khẩu</label>
          <input type="password" id="regPass2" autocomplete="new-password">
          <small class="error" id="regPass2Err"></small>
          <button type="submit" class="btn-login wide">Đăng ký tài khoản</button>
        </form>
        <p class="modal-switch">Đã có tài khoản? <a href="#" id="toLogin">Đăng nhập</a></p>
      </div>
    </div>`);
  const regModal = $('#registerModal'), regForm = $('#registerForm');
  translatePage(); // dịch luôn phần vừa tạo bằng JS (khi đang ở English)

  const openModal = m => { m.hidden = false; m.querySelector('input').focus(); };
  const closeModal = m => { m.hidden = true; };

  loginBtn.addEventListener('click', () => openModal(modal));
  regBtn.addEventListener('click', () => openModal(regModal));
  $('#closeLogin').addEventListener('click', () => closeModal(modal));
  $('#closeRegister').addEventListener('click', () => closeModal(regModal));
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
  regModal.addEventListener('click', e => { if (e.target === regModal) closeModal(regModal); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeModal(modal); closeModal(regModal); }
  });
  $('#toRegister').addEventListener('click', e => { e.preventDefault(); closeModal(modal); openModal(regModal); });
  $('#toLogin').addEventListener('click', e => { e.preventDefault(); closeModal(regModal); openModal(modal); });

  /* Đăng nhập → chuyển sang dashboard */
  form.addEventListener('submit', e => {
    e.preventDefault();
    const email = $('#email').value.trim();
    const pass = $('#password').value;
    const emailOk = Auth.EMAIL_RE.test(email);
    const passOk = pass.length >= 6;
    $('#emailErr').textContent = emailOk ? '' : tr('Vui lòng nhập email hợp lệ.');
    $('#passErr').textContent = passOk ? '' : tr('Mật khẩu cần ít nhất 6 ký tự.');
    if (!emailOk || !passOk) return;
    const r = Auth.login(email, pass);
    if (!r.ok) { $('#passErr').textContent = tr(r.error); return; }
    form.reset();
    closeModal(modal);
    renderAuth();
    goDashboard();
  });

  /* Đăng ký → tự đăng nhập rồi chuyển sang dashboard */
  regForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#regName').value.trim();
    const email = $('#regEmail').value.trim();
    const pass = $('#regPass').value;
    const pass2 = $('#regPass2').value;
    const nameOk = name.length >= 2;
    const emailOk = Auth.EMAIL_RE.test(email);
    const passOk = pass.length >= 6;
    const matchOk = pass === pass2;
    $('#regNameErr').textContent = nameOk ? '' : tr('Vui lòng nhập họ và tên.');
    $('#regEmailErr').textContent = emailOk ? '' : tr('Vui lòng nhập email hợp lệ.');
    $('#regPassErr').textContent = passOk ? '' : tr('Mật khẩu cần ít nhất 6 ký tự.');
    $('#regPass2Err').textContent = matchOk ? '' : tr('Mật khẩu nhập lại không khớp.');
    if (!(nameOk && emailOk && passOk && matchOk)) return;
    const r = Auth.register({ name, email, password: pass });
    if (!r.ok) { $('#regEmailErr').textContent = tr(r.error); return; }
    Auth.login(email, pass);
    regForm.reset();
    closeModal(regModal);
    renderAuth();
    goDashboard();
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

  /* ---------- Bài do bạn đọc đóng góp (đã được admin duyệt) hiện đầu cột chính ---------- */
  const colMain = $('.col-main');
  if (colMain && !isArticle && Auth.posts) {
    const ap = Auth.posts.approved().slice(0, 3);
    if (ap.length) {
      const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const wrap = document.createElement('div');
      wrap.innerHTML = ap.map(p => `
        <section class="block article" data-cat="doc-gia">
          <div class="block-text">
            <h4 class="section-label">${e(p.cat)} · <span>Bạn đọc đóng góp</span></h4>
            <a href="BaiViet.html?id=${e(p.id)}"><h3>${e(p.title)}</h3></a>
            ${p.desc ? `<p>${e(p.desc)}</p>` : ''}
            <span class="meta">${e(p.author)} · ${Math.max(1, Math.round(p.body.split(/\s+/).length / 200))} phút đọc</span>
          </div>
          <div class="thumb art-1">${p.image ? `<img src="${e(p.image)}" alt="">` : ''}</div>
        </section>`).join('');
      colMain.prepend(...wrap.children);
      translatePage();
    }
  }

  /* Tìm kiếm từ ?q=... (chạy sau cùng để cũng lọc được bài của bạn đọc) */
  const q0 = new URLSearchParams(location.search).get('q');
  if (q0 && !isArticle) { input.value = q0; input.dispatchEvent(new Event('input')); }
})();