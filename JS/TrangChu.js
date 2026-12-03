(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Bộ dịch giao diện (vi / en / fr / ru) ---------- */
  let lCur = 'vi';
  try { lCur = localStorage.getItem('lang') || 'vi'; } catch (e) {}
  const ROWS = [ // [vi, en, fr, ru]
    ['Thời sự','News','Actualités','Новости'],
    ['Thế giới','World','Monde','Мир'],
    ['Kinh doanh','Business','Économie','Бизнес'],
    ['Văn hóa','Culture','Culture','Культура'],
    ['Đời sống','Lifestyle','Société','Жизнь'],
    ['Ý kiến','Opinion','Opinions','Мнения'],
    ['Video','Video','Vidéo','Видео'],
    ['Giải trí','Entertainment','Divertissement','Развлечения'],
    ['Trò chơi','Games','Jeux','Игры'],
    ['Ẩm thực','Food','Gastronomie','Кулинария'],
    ['Thể thao','Sports','Sport','Спорт'],
    ['Công nghệ','Technology','Technologie','Технологии'],
    ['Sức khỏe','Health','Santé','Здоровье'],
    ['Du lịch','Travel','Voyage','Путешествия'],
    ['Giáo dục','Education','Éducation','Образование'],
    ['Điều tra của Star Paper','Star Paper Investigation','Enquête de Star Paper','Расследование Star Paper'],
    ['Tin mới','Latest news','Dernières infos','Последние новости'],
    ['Đọc nhiều nhất','Most read','Les plus lus','Самое читаемое'],
    ['Đăng nhập','Log in','Connexion','Войти'],
    ['Báo in hôm nay','Today’s paper','Journal du jour','Сегодняшний номер'],
    ['Chọn ngôn ngữ','Choose language','Choisir la langue','Выберите язык'],
    ['Giới thiệu','About us','À propos','О нас'],
    ['Liên hệ','Contact','Contact','Контакты'],
    ['Tuyển dụng','Careers','Recrutement','Вакансии'],
    ['Chuyên mục','Sections','Rubriques','Разделы'],
    ['Về chúng tôi','About','Qui sommes-nous','О издании'],
    ['Mật khẩu','Password','Mot de passe','Пароль'],
    ['Tìm kiếm bài viết…','Search articles…','Rechercher des articles…','Поиск статей…'],
    ['Không tìm thấy bài viết phù hợp.','No matching articles found.','Aucun article trouvé.','Подходящих статей не найдено.'],
    ['Tin tức mỗi ngày, trung thực và rõ ràng.','Daily news, honest and clear.','L’actualité du jour, honnête et claire.','Ежедневные новости: честно и ясно.'],
    ['© 2026 Star Paper. Bài tập môn Lập trình Web.','© 2026 Star Paper. Web programming course project.','© 2026 Star Paper. Projet du cours de programmation web.','© 2026 Star Paper. Учебный проект по веб-программированию.'],
    ['Chức năng này đang được phát triển.','This feature is under development.','Cette fonctionnalité est en cours de développement.','Эта функция в разработке.'],
    ['Đã bật giao diện tối','Dark mode on','Mode sombre activé','Тёмная тема включена'],
    ['Đã bật giao diện sáng','Light mode on','Mode clair activé','Светлая тема включена'],
    ['Vui lòng nhập email hợp lệ.','Please enter a valid email.','Veuillez saisir un e-mail valide.','Введите корректный email.'],
    ['Mật khẩu cần ít nhất 6 ký tự.','Password must be at least 6 characters.','Le mot de passe doit contenir au moins 6 caractères.','Пароль должен содержать не менее 6 символов.'],
    ['Trang chủ','Home','Accueil','Главная'],
    ['Tin liên quan','Related stories','À lire aussi','Похожие материалы'],
    ['Sao chép liên kết','Copy link','Copier le lien','Копировать ссылку'],
    ['In bài','Print','Imprimer','Печать'],
    ['Đã sao chép liên kết.','Link copied.','Lien copié.','Ссылка скопирована.'],
    ['Không tìm thấy bài viết.','Article not found.','Article introuvable.','Статья не найдена.'],
    ['Quay lại trang chủ','Back to home','Retour à l’accueil','На главную'],
    ['Bởi','By','Par','Автор'],
    ['Tin nóng','Breaking','À la une','Срочно'],
    ['Điều tra','Investigation','Enquête','Расследование'],
    ['Tin tức','News','Actualités','Новости'],
    ['Dữ liệu hợp lệ. Chức năng đăng nhập sẽ làm ở bước sau.','Valid data. Login will be built in a later step.','Données valides. La connexion sera ajoutée plus tard.','Данные верны. Вход будет добавлен позже.']
  ];
  const PHRASES = [['phút đọc','min read','min de lecture','мин. чтения'],['bình luận','comments','commentaires','комментариев'],['kết quả','results','résultats','результатов']];
  const IDX = { en: 1, fr: 2, ru: 3 };
  function tr(s) {
    const k = IDX[lCur];
    if (!k) return s;
    const t = s.trim();
    const row = ROWS.find(r => r[0] === t);
    if (row) return s.replace(t, row[k]);
    return PHRASES.reduce((out, r) => out.split(r[0]).join(r[k]), s);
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
    const si = $('#searchInput');
    si.dataset.vi = si.dataset.vi || si.placeholder;
    si.placeholder = tr(si.dataset.vi);
    const loc = IDX[lCur] ? lCur : 'vi-VN';
    const ad = $('#artDate');
    if (ad) ad.textContent = new Date(+ad.dataset.ts).toLocaleDateString(loc, { day: 'numeric', month: 'long', year: 'numeric' });
    $('#today').textContent = new Date().toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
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

  /* ---------- Chọn ngôn ngữ ---------- */
  const languages = [
    { code: 'vi', name: 'Tiếng Việt' }, { code: 'en', name: 'English' },
    { code: 'zh', name: '中文' }, { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' }, { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' }, { code: 'de', name: 'Deutsch' },
    { code: 'ru', name: 'Русский' }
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
      showToast(IDX[l.code] || l.code === 'vi' ? l.name : 'Đã chọn ' + l.name + ' (bản dịch đang được phát triển)');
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
})();