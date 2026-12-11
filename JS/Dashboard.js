/* Dashboard: tổng quan, hồ sơ, đăng bài, duyệt bài, quản lý người dùng (dữ liệu từ JS/TaiKhoan.js) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  if (!window.Auth || !Auth.current()) { location.replace('TrangChu.html'); return; }

  const VIEWS = ['tong-quan', 'ho-so', 'dang-bai', 'duyet-bai', 'nguoi-dung'];
  const ADMIN_VIEWS = ['duyet-bai', 'nguoi-dung'];
  const TITLES = { 'tong-quan': 'Tổng quan', 'ho-so': 'Hồ sơ', 'dang-bai': 'Đăng bài', 'duyet-bai': 'Duyệt bài', 'nguoi-dung': 'Người dùng' };
  const roleName = r => r === 'admin' ? 'Quản trị viên' : 'Người dùng';
  const fmt = iso => { try { return new Date(iso).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { return ''; } };
  const initial = u => (u.name || u.email || '?').trim().charAt(0).toUpperCase();
  const badge = r => `<span class="d-role ${esc(r)}">${roleName(r)}</span>`;
  const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; };

  const STATUS = { pending: 'Chờ duyệt', approved: 'Đã đăng', rejected: 'Bị từ chối' };
  const stBadge = s => `<span class="d-status ${esc(s)}">${STATUS[s] || esc(s)}</span>`;

  let filter = 'all', query = '', pending = null, toastTimer;
  let postImage = '', rFilter = 'pending', rejecting = null;

  function toast(t) {
    const el = $('#toast');
    el.textContent = t;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ---------- Thanh bên ---------- */
  function renderSide(me) {
    $('#sideAv').textContent = initial(me);
    $('#sideName').textContent = me.name || me.email;
    $('#sideRole').textContent = roleName(me.role);
    $$('[data-admin]').forEach(el => { el.hidden = me.role !== 'admin'; });
  }

  /* ---------- Tổng quan ---------- */
  function renderOverview(me) {
    const users = Auth.list();
    const admins = users.filter(u => u.role === 'admin').length;
    $('#hello').textContent = greeting() + ', ' + (me.name || me.email);
    if (me.role === 'admin') {
      const waiting = Auth.posts.all().filter(p => p.status === 'pending').length;
      $('#summary').textContent = `Hệ thống hiện có ${users.length} tài khoản, trong đó ${admins} quản trị viên. ` +
        (waiting ? `Có ${waiting} bài đang chờ duyệt.` : 'Không có bài nào chờ duyệt.');
    } else {
      $('#summary').textContent = `Bạn tham gia Star Paper từ ngày ${fmt(me.created)}.`;
    }
    const recent = $('#recentBox');
    recent.hidden = me.role !== 'admin';
    if (me.role === 'admin') {
      const latest = users.slice().sort((a, b) => new Date(b.created) - new Date(a.created)).slice(0, 4);
      $('#recentList').innerHTML = latest.map(u => `
        <li><span class="av">${esc(initial(u))}</span>
          <div class="grow"><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div>
          <time datetime="${esc(u.created)}">${fmt(u.created)}</time></li>`).join('');
    }
  }

  /* ---------- Hồ sơ ---------- */
  function renderProfile(me) {
    $('#profAv').textContent = initial(me);
    $('#pName').value = me.name;
    $('#pEmail').value = me.email;
    $('#pRole').value = roleName(me.role);
    $('#pJoined').value = fmt(me.created);
    $('#pName').readOnly = !!me.locked;
    $('#saveProfile').hidden = !!me.locked;
    $('#lockedNote').hidden = !me.locked;
    $('#pNameErr').textContent = '';
  }

  /* ---------- Người dùng ---------- */
  function renderUsers(me) {
    if (me.role !== 'admin') return;
    const all = Auth.list();
    const count = f => f === 'all' ? all.length : all.filter(u => u.role === f).length;
    $('#filters').innerHTML = [['all', 'Tất cả'], ['admin', 'Quản trị viên'], ['user', 'Người dùng']].map(([k, l]) =>
      `<button type="button" data-f="${k}" class="${filter === k ? 'on' : ''}" aria-pressed="${filter === k}">${l}<span>${count(k)}</span></button>`).join('');

    const rows = all.filter(u => (filter === 'all' || u.role === filter) && (!query || norm(u.name + ' ' + u.email).includes(query)));
    $('#userRows').innerHTML = rows.map(u => {
      let act;
      if (u.email === me.email) act = '<span class="muted">Tài khoản của bạn</span>';
      else if (u.locked) act = '<span class="muted">Tài khoản mẫu</span>';
      else act = `<div class="row-act">
          <button type="button" class="btn-outline btn-sm" data-act="role" data-id="${esc(u.id)}" data-role="${u.role === 'admin' ? 'user' : 'admin'}">${u.role === 'admin' ? 'Hạ xuống người dùng' : 'Nâng lên quản trị viên'}</button>
          <button type="button" class="btn-outline btn-sm d-danger" data-act="del" data-id="${esc(u.id)}">Xóa</button></div>`;
      return `<tr>
        <td><div class="who"><span class="av">${esc(initial(u))}</span><div><b>${esc(u.name)}</b><small>${esc(u.email)}</small></div></div></td>
        <td>${badge(u.role)}</td>
        <td class="col-date">${fmt(u.created)}</td>
        <td class="col-act">${act}</td></tr>`;
    }).join('');
    const empty = $('#empty');
    empty.hidden = rows.length > 0;
    if (!rows.length) empty.textContent = query
      ? `Không có tài khoản nào khớp với “${$('#q').value.trim()}”. Hãy thử từ khóa khác hoặc đổi bộ lọc.`
      : 'Chưa có tài khoản nào trong nhóm này.';
  }

  /* ---------- Đăng bài ---------- */
  $('#postCat').innerHTML = Auth.posts.CATS.map(c => `<option>${esc(c)}</option>`).join('');

  /* Thu nhỏ ảnh về tối đa 1200px, nén JPEG để vừa localStorage */
  function readImage(file) {
    return new Promise((resolve, reject) => {
      if (!/^image\//.test(file.type)) return reject(new Error('Vui lòng chọn tệp ảnh.'));
      const fr = new FileReader();
      fr.onerror = () => reject(new Error('Không đọc được ảnh.'));
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => reject(new Error('Không đọc được ảnh.'));
        im.onload = () => {
          const k = Math.min(1, 1200 / im.width);
          const c = document.createElement('canvas');
          c.width = Math.round(im.width * k);
          c.height = Math.round(im.height * k);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.8));
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function clearImage() {
    postImage = '';
    $('#postImage').value = '';
    $('#postPreviewBox').hidden = true;
    $('#postPreview').removeAttribute('src');
  }

  function renderMyPosts() {
    const posts = Auth.posts.mine();
    $('#myEmpty').hidden = posts.length > 0;
    $('#myPosts').innerHTML = posts.map(p => `
      <li class="d-post">
        ${p.image ? `<img class="d-post-img" src="${esc(p.image)}" alt="">` : ''}
        <div class="grow">
          <b>${esc(p.title)}</b>
          <small>${esc(p.cat)} · ${fmt(p.created)}</small>
          ${p.status === 'rejected' && p.note ? `<p class="d-note">Lý do từ chối: ${esc(p.note)}</p>` : ''}
        </div>
        ${stBadge(p.status)}
        <div class="row-act">
          ${p.status === 'approved' ? `<a class="btn-outline btn-sm" href="BaiViet.html?id=${esc(p.id)}">Xem bài</a>` : ''}
          <button type="button" class="btn-outline btn-sm d-danger" data-pdel="${esc(p.id)}">Xóa</button>
        </div>
      </li>`).join('');
  }

  /* ---------- Duyệt bài ---------- */
  function renderReview(me) {
    if (me.role !== 'admin') return;
    const all = Auth.posts.all();
    const cnt = f => f === 'all' ? all.length : all.filter(p => p.status === f).length;
    $('#pendingCount').textContent = cnt('pending') || '';
    $('#rFilters').innerHTML = [['pending', 'Chờ duyệt'], ['approved', 'Đã đăng'], ['rejected', 'Từ chối'], ['all', 'Tất cả']].map(([k, l]) =>
      `<button type="button" data-rf="${k}" class="${rFilter === k ? 'on' : ''}" aria-pressed="${rFilter === k}">${l}<span>${cnt(k)}</span></button>`).join('');
    const rows = all.filter(p => rFilter === 'all' || p.status === rFilter);
    $('#reviewEmpty').hidden = rows.length > 0;
    $('#reviewList').innerHTML = rows.map(p => `
      <article class="d-review">
        <header>
          <div><b>${esc(p.title)}</b>
            <small>${esc(p.author)} (${esc(p.authorEmail)}) · ${esc(p.cat)} · ${fmt(p.created)}</small></div>
          ${stBadge(p.status)}
        </header>
        ${p.desc ? `<p>${esc(p.desc)}</p>` : ''}
        <details>
          <summary>Xem toàn bộ nội dung</summary>
          ${p.image ? `<img class="d-review-img" src="${esc(p.image)}" alt="">` : ''}
          <div class="d-body">${p.body.split(/\n+/).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}</div>
        </details>
        ${p.status === 'rejected' && p.note ? `<p class="d-note">Lý do từ chối: ${esc(p.note)}</p>` : ''}
        <div class="row-act">
          ${p.status !== 'approved' ? `<button type="button" class="btn-login btn-sm" data-ract="approve" data-id="${esc(p.id)}">Duyệt</button>` : `<a class="btn-outline btn-sm" href="BaiViet.html?id=${esc(p.id)}">Xem bài</a>`}
          ${p.status !== 'rejected' ? `<button type="button" class="btn-outline btn-sm" data-ract="reject" data-id="${esc(p.id)}">Từ chối</button>` : ''}
          <button type="button" class="btn-outline btn-sm d-danger" data-ract="del" data-id="${esc(p.id)}">Xóa</button>
        </div>
      </article>`).join('');
  }

  /* ---------- Điều hướng bằng #hash ---------- */
  function route() {
    const me = Auth.current();
    if (!me) { location.replace('TrangChu.html'); return; }
    let v = location.hash.slice(1);
    if (!VIEWS.includes(v) || (ADMIN_VIEWS.includes(v) && me.role !== 'admin')) v = 'tong-quan';
    $$('.d-view').forEach(el => { el.hidden = el.dataset.view !== v; });
    $$('.d-nav a').forEach(a => {
      const on = a.dataset.view === v;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.title = TITLES[v] + ' – Star Paper';
  }

  function render() {
    const me = Auth.current();
    if (!me) { location.replace('TrangChu.html'); return; }
    renderSide(me); renderOverview(me); renderProfile(me); renderUsers(me);
    renderMyPosts(); renderReview(me); route();
  }

  /* ---------- Sự kiện ---------- */
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', () => {
    const a = document.activeElement;
    if (a && a.closest && a.closest('#postForm')) return;   // đang gõ bài: không vẽ lại
    render();
  });

  $('#q').addEventListener('input', e => { query = norm(e.target.value.trim()); renderUsers(Auth.current()); });
  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('button[data-f]');
    if (!b) return;
    filter = b.dataset.f;
    renderUsers(Auth.current());
  });

  const dlg = $('#dlg');
  $('#userRows').addEventListener('click', e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const u = Auth.list().find(x => x.id === b.dataset.id);
    if (!u) return;
    if (b.dataset.act === 'role') {
      const r = Auth.setRole(u.id, b.dataset.role);
      toast(r.ok ? `Đã đổi ${u.name} thành ${roleName(b.dataset.role).toLowerCase()}.` : r.error);
      render();
    } else {
      pending = u;
      $('#dlgText').textContent = `Tài khoản của ${u.name} (${u.email}) sẽ bị xóa và không thể đăng nhập nữa.`;
      dlg.returnValue = '';
      dlg.showModal();
    }
  });
  dlg.addEventListener('close', () => {
    if (dlg.returnValue === 'ok' && pending) {
      const r = Auth.remove(pending.id);
      toast(r.ok ? `Đã xóa tài khoản của ${pending.name}.` : r.error);
      render();
    }
    pending = null;
  });

  $('#profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.updateName($('#pName').value);
    $('#pNameErr').textContent = r.ok ? '' : r.error;
    if (r.ok) { toast('Đã lưu tên mới.'); render(); }
  });

  /* Đăng bài */
  $('#postImage').addEventListener('change', async e => {
    const f = e.target.files[0];
    $('#postImgErr').textContent = '';
    if (!f) return clearImage();
    if (f.size > 10 * 1024 * 1024) { clearImage(); $('#postImgErr').textContent = 'Ảnh quá lớn (tối đa 10 MB).'; return; }
    try {
      postImage = await readImage(f);
      $('#postPreview').src = postImage;
      $('#postPreviewBox').hidden = false;
    } catch (err) { clearImage(); $('#postImgErr').textContent = err.message; }
  });
  $('#postImgRemove').addEventListener('click', clearImage);

  const body = $('#postBody');
  body.removeAttribute('maxlength');
  const grow = () => { body.style.height = 'auto'; body.style.height = Math.max(body.scrollHeight + 4, 200) + 'px'; };
  body.addEventListener('input', grow);

  $('#postForm').addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.posts.submit({
      title: $('#postTitle').value, cat: $('#postCat').value,
      desc: $('#postDesc').value, body: $('#postBody').value, image: postImage
    });
    $('#postErr').textContent = r.ok ? '' : r.error;
    if (!r.ok) return;
    e.target.reset(); clearImage(); body.style.height = '';
    toast(r.post.status === 'approved' ? 'Đã đăng bài.' : 'Đã gửi bài, đang chờ quản trị viên duyệt.');
    render();
  });

  $('#myPosts').addEventListener('click', e => {
    const b = e.target.closest('[data-pdel]');
    if (!b || !confirm('Xóa bài viết này?')) return;
    const r = Auth.posts.remove(b.dataset.pdel);
    toast(r.ok ? 'Đã xóa bài viết.' : r.error);
    render();
  });

  /* Duyệt bài */
  $('#rFilters').addEventListener('click', e => {
    const b = e.target.closest('[data-rf]');
    if (!b) return;
    rFilter = b.dataset.rf;
    renderReview(Auth.current());
  });

  const rejDlg = $('#rejDlg');
  $('#reviewList').addEventListener('click', e => {
    const b = e.target.closest('[data-ract]');
    if (!b) return;
    const p = Auth.posts.get(b.dataset.id);
    if (!p) return;
    if (b.dataset.ract === 'approve') {
      const r = Auth.posts.review(p.id, 'approved');
      toast(r.ok ? 'Đã duyệt, bài viết đã được đăng.' : r.error);
      render();
    } else if (b.dataset.ract === 'reject') {
      rejecting = p;
      $('#rejText').textContent = `Bài “${p.title}” của ${p.author}.`;
      $('#rejNote').value = '';
      rejDlg.returnValue = '';
      rejDlg.showModal();
    } else if (confirm('Xóa hẳn bài viết này?')) {
      const r = Auth.posts.remove(p.id);
      toast(r.ok ? 'Đã xóa bài viết.' : r.error);
      render();
    }
  });
  rejDlg.addEventListener('close', () => {
    if (rejDlg.returnValue === 'ok' && rejecting) {
      const r = Auth.posts.review(rejecting.id, 'rejected', $('#rejNote').value);
      toast(r.ok ? 'Đã từ chối bài viết.' : r.error);
      render();
    }
    rejecting = null;
  });

  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
  $('#logout').addEventListener('click', () => { Auth.logout(); location.href = 'TrangChu.html'; });

  render();
})();