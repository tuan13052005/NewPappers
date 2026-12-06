/* Dashboard: tổng quan, hồ sơ cá nhân, quản lý người dùng (dữ liệu từ JS/TaiKhoan.js) */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

  if (!window.Auth || !Auth.current()) { location.replace('TrangChu.html'); return; }

  const VIEWS = ['tong-quan', 'ho-so', 'nguoi-dung'];
  const TITLES = { 'tong-quan': 'Tổng quan', 'ho-so': 'Hồ sơ', 'nguoi-dung': 'Người dùng' };
  const roleName = r => r === 'admin' ? 'Quản trị viên' : 'Người dùng';
  const fmt = iso => { try { return new Date(iso).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) { return ''; } };
  const initial = u => (u.name || u.email || '?').trim().charAt(0).toUpperCase();
  const badge = r => `<span class="d-role ${esc(r)}">${roleName(r)}</span>`;
  const greeting = () => { const h = new Date().getHours(); return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'; };

  let filter = 'all', query = '', pending = null, toastTimer;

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
    $('#summary').textContent = me.role === 'admin'
      ? `Hệ thống hiện có ${users.length} tài khoản, trong đó ${admins} quản trị viên.`
      : `Bạn tham gia Star Paper từ ngày ${fmt(me.created)}.`;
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

  /* ---------- Điều hướng bằng #hash ---------- */
  function route() {
    const me = Auth.current();
    if (!me) { location.replace('TrangChu.html'); return; }
    let v = location.hash.slice(1);
    if (!VIEWS.includes(v) || (v === 'nguoi-dung' && me.role !== 'admin')) v = 'tong-quan';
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
    renderSide(me); renderOverview(me); renderProfile(me); renderUsers(me); route();
  }

  /* ---------- Sự kiện ---------- */
  window.addEventListener('hashchange', route);
  window.addEventListener('storage', render);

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

  $('#themeBtn').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
  $('#logout').addEventListener('click', () => { Auth.logout(); location.href = 'TrangChu.html'; });

  render();
})();