(function () {
  'use strict';
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const PX = 'https://images.pexels.com/photos/';
  const Q = '?auto=compress&cs=tinysrgb&w=480';
  const IMG = {
    'bai-1': PX + '16928407/pexels-photo-16928407/free-photo-of-people-waiting-on-station-platform.jpeg' + Q,
    'bai-2': PX + '1084542/pexels-photo-1084542.jpeg' + Q,
    'bai-3': PX + '5220022/pexels-photo-5220022.jpeg' + Q,
    'bai-6': PX + '1084543/pexels-photo-1084543.jpeg' + Q,
    'bai-7': PX + '29000197/pexels-photo-29000197/free-photo-of-lush-green-rice-terraces-in-vietnam-landscape.jpeg' + Q,
    'bai-15': PX + '18361691/pexels-photo-18361691.jpeg' + Q,
    'bai-17': PX + '37887598/pexels-photo-37887598/free-photo-of-stunning-rice-terraces-in-vietnam-at-twilight.jpeg' + Q,
    'bai-40': PX + '3692063/pexels-photo-3692063.jpeg' + Q
  };
  const img = id => IMG[id] || `https://picsum.photos/seed/starpaper-${id}/480/320`;

  /* Mỗi mục: subs = mục nhỏ, posts = [id bài, tiêu đề] (id khớp DuLieu.js) */
  const MENU = {
    'Thời sự': {
      subs: ['Pháp luật', 'Dân sinh', 'Lao động - Việc làm', 'Quyền được biết', 'Phóng sự / Điều tra', 'Quốc phòng', 'Chống tin giả', 'Thành tựu y khoa'],
      posts: [['bai-1', 'Thành phố khởi động tuyến metro mới, hàng nghìn người trải nghiệm ngày đầu'], ['bai-4', 'Kỳ họp cuối năm: Nhiều dự án luật được thảo luận'], ['bai-5', 'Giá điện, xăng dầu cuối năm: điều gì sẽ thay đổi?']]
    },
    'Thế giới': {
      subs: ['Tin tức', 'Phân tích', 'Quân sự', 'Kinh tế thế giới', 'Người Việt năm châu', 'Chuyện lạ', 'Hồ sơ', 'Góc nhìn'],
      posts: [['bai-7', 'Bản tin hôm nay: Nhịp sống nơi tuyến đầu và hệ lụy toàn cầu'], ['bai-19', 'Hội nghị khí hậu khép lại với nhiều cam kết mới'], ['bai-8', 'Cơn sốt vàng và những hệ lụy ít người biết']]
    },
    'Kinh doanh': {
      subs: ['Chứng khoán', 'Doanh nghiệp', 'Bất động sản', 'Ngân hàng', 'Tài chính cá nhân', 'Thương mại điện tử', 'Khởi nghiệp', 'Giá vàng'],
      posts: [['bai-2', 'Xuất khẩu nông sản lập kỷ lục, thị trường mới mở rộng'], ['bai-9', 'Doanh nghiệp nhỏ đón mùa mua sắm cuối năm'], ['bai-21', 'Thương mại điện tử: Mùa giảm giá lớn nhất năm bắt đầu']]
    },
    'Văn hóa': {
      subs: ['Sách', 'Di sản', 'Mỹ thuật', 'Âm nhạc', 'Sân khấu', 'Lễ hội', 'Làng nghề', 'Điện ảnh'],
      posts: [['bai-3', 'Lễ hội đèn lồng cổ trở lại phố cổ sau nhiều năm gián đoạn'], ['bai-15', 'Những trang sách cũ tìm lại độc giả trong thời đại số'], ['bai-40', 'Làng nghề gốm truyền thống tìm hướng đi mới']]
    },
    'Đời sống': {
      subs: ['Gia đình', 'Nhà đẹp', 'Sức khỏe', 'Giáo dục', 'Tình yêu - Hôn nhân', 'Thời trang', 'Làm đẹp', 'Thú cưng'],
      posts: [['bai-6', 'Vì sao người trẻ chọn sống chậm ở thành phố lớn'], ['bai-13', 'Căn bếp nhỏ gọn cho gia đình trẻ ở chung cư'], ['bai-16', 'Ngủ đủ giấc: Thói quen nhỏ, thay đổi lớn']]
    },
    'Ý kiến': {
      subs: ['Bình luận', 'Góc nhìn', 'Đối thoại', 'Diễn đàn', 'Thư độc giả', 'Tranh luận', 'Chuyên gia', 'Biếm họa'],
      posts: [['bai-23', 'Chăm sóc sức khỏe đang là bài toán chi phí sinh hoạt'], ['bai-14', 'Trợ lý ảo trong lớp học: Lợi ích và rủi ro'], ['bai-38', 'Học tiếng Anh mỗi ngày 15 phút có thật sự hiệu quả?']]
    },
    'Video': {
      subs: ['Thời sự', 'Đời sống', 'Giải trí', 'Thể thao', 'Ẩm thực', 'Du lịch', 'Clip nóng', 'Phóng sự video'],
      posts: [['bai-3', 'Lễ hội đèn lồng cổ trở lại phố cổ sau nhiều năm gián đoạn'], ['bai-17', 'Những cung đường mùa đông đáng đi nhất miền Bắc'], ['bai-11', 'Bí quyết nấu phở ngày lạnh của người Hà Nội']]
    },
    'Giải trí': {
      subs: ['Phim', 'Nhạc', 'Sao Việt', 'Truyền hình', 'Thời trang', 'Sách', 'Hậu trường', 'Showbiz quốc tế'],
      posts: [['bai-12', 'Phim Việt cuối năm: Những cái tên được chờ đợi'], ['bai-37', 'Cà phê vỉa hè: Câu chuyện của những người giữ nghề'], ['bai-15', 'Những trang sách cũ tìm lại độc giả trong thời đại số']]
    },
    'Trò chơi': {
      subs: ['Ô chữ', 'Sudoku', 'Đố vui', 'Game online', 'Esports', 'Giải đố', 'Cờ', 'Trò chơi trí tuệ'],
      posts: [['bai-14', 'Trợ lý ảo trong lớp học: Lợi ích và rủi ro'], ['bai-38', 'Học tiếng Anh mỗi ngày 15 phút có thật sự hiệu quả?'], ['bai-39', 'Khảo sát: Người trẻ ưu tiên điều gì khi chọn việc làm']]
    },
    'Ẩm thực': {
      subs: ['Công thức', 'Món Việt', 'Quán ngon', 'Ẩm thực thế giới', 'Bánh Tết', 'Cà phê - Trà', 'Mẹo bếp', 'Đặc sản'],
      posts: [['bai-11', 'Bí quyết nấu phở ngày lạnh của người Hà Nội'], ['bai-22', 'Bánh chưng, bánh tét: Vị Tết trong từng nếp gói'], ['bai-30', 'Món ăn dân dã khiến thực khách quốc tế thích thú']]
    },
    'Thể thao': {
      subs: ['Bóng đá', 'Bóng chuyền', 'Quần vợt', 'Võ thuật', 'Điền kinh', 'Lịch thi đấu', 'Kết quả', 'Thể thao trong nước'],
      posts: [['bai-10', 'Đội tuyển chốt danh sách cho giải đấu khu vực'], ['bai-20', 'Giải bóng chuyền toàn quốc: Chung kết sớm gọi tên hai đội mạnh'], ['bai-31', 'Lịch thi đấu các giải thể thao cuối năm']]
    }
  };

  /* Gắn khóa tiếng Việt TRƯỚC khi bộ dịch đổi chữ */
  const items = [...nav.querySelectorAll('li')];
  items.forEach(li => { li.dataset.key = li.textContent.trim(); });

  /* MỚI (a): mục chính trỏ tới trang chuyên mục, bỏ data-soon */
  items.forEach(li => {
    const a = li.querySelector('a');
    if (MENU[li.dataset.key]) {
      a.href = 'ChuDe.html?m=' + encodeURIComponent(li.dataset.key);
      a.removeAttribute('data-soon');
    }
  });

  const mega = document.createElement('div');
  mega.className = 'mega';
  mega.hidden = true;
  mega.innerHTML = `<div class="container mega-inner">
    <div class="mega-left"><ul class="mega-subs"></ul></div>
    <div class="mega-cards"></div></div>`;
  nav.appendChild(mega);

  const subsEl = mega.querySelector('.mega-subs');
  const cardsEl = mega.querySelector('.mega-cards');
  let activeLi = null;

  const desktop = () => window.matchMedia('(min-width:601px)').matches;

  function openFor(li) {
    const data = MENU[li.dataset.key];
    if (!data || !desktop()) return close();
    if (activeLi) activeLi.classList.remove('is-open');
    activeLi = li;
    li.classList.add('is-open');
    /* MỚI (b): mỗi mục nhỏ là một link tới trang chủ đề */
    subsEl.innerHTML = data.subs.map(s =>
      `<li><a href="ChuDe.html?m=${encodeURIComponent(li.dataset.key)}&s=${encodeURIComponent(s)}">${s}</a></li>`
    ).join('');
    cardsEl.innerHTML = data.posts.map(([id, t]) => `
      <a class="mega-card" href="BaiViet.html?id=${id}">
        <div class="thumb art-${(parseInt(id.slice(4), 10) % 8) + 1}">
          <img src="${img(id)}" width="480" height="320" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">
        </div>
        <h3>${t}</h3>
      </a>`).join('');
    mega.hidden = false;
  }
  function close() {
    mega.hidden = true;
    if (activeLi) activeLi.classList.remove('is-open');
    activeLi = null;
  }

  items.forEach(li => {
    li.addEventListener('mouseenter', () => openFor(li));
    li.addEventListener('focusin', () => openFor(li));
  });
  nav.addEventListener('mouseleave', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) close(); });
  window.addEventListener('resize', () => { if (!desktop()) close(); });

  /* Mục nhỏ nào còn data-soon thì chỉ hiện thông báo (hiện không còn mục nào) */
  subsEl.addEventListener('click', e => {
    const a = e.target.closest('a[data-soon]');
    if (!a) return;
    e.preventDefault();
    if (window.showToast) window.showToast('Chức năng này đang được phát triển.');
  });
})();