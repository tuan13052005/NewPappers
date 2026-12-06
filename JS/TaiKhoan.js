/* Dữ liệu & xử lý tài khoản (nội dung mẫu cho bài tập).
   Lưu ý: trình duyệt không thể ghi ngược vào file .js, nên:
   - SEED_ACCOUNTS là các tài khoản có sẵn ngay trong file này (chỉ đọc).
   - Tài khoản đăng ký mới được lưu vào localStorage, rồi gộp chung với SEED_ACCOUNTS.
   Mật khẩu đang lưu dạng chữ thường, chỉ dùng cho demo – không dùng cho hệ thống thật. */
(function () {
  'use strict';

  const SEED_ACCOUNTS = [
    { id: 'u-admin', name: 'Quản trị viên', email: 'admin@starpaper.example', password: 'admin123', role: 'admin', created: '2026-01-01T00:00:00.000Z' },
    { id: 'u-demo', name: 'Nguyễn Văn Demo', email: 'demo@starpaper.example', password: '123456', role: 'user', created: '2026-01-02T00:00:00.000Z' }
  ];

  const K_ACC = 'accounts';   // tài khoản đăng ký thêm
  const K_SESSION = 'user';   // phiên đăng nhập: { email }
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const norm = e => String(e || '').trim().toLowerCase();
  const stored = () => read(K_ACC, []);
  const all = () => SEED_ACCOUNTS.map(a => ({ ...a, locked: true })).concat(stored());
  const findByEmail = e => all().find(a => a.email === norm(e)) || null;
  const pub = a => { const { password, ...rest } = a; return rest; }; // không trả mật khẩu ra ngoài

  function current() {
    const s = read(K_SESSION, null);
    if (!s || !s.email) return null;
    const acc = findByEmail(s.email);
    if (!acc) { try { localStorage.removeItem(K_SESSION); } catch (e) {} return null; }
    return pub(acc);
  }
  const needAdmin = () => { const me = current(); return me && me.role === 'admin' ? me : null; };

  function register({ name, email, password }) {
    name = String(name || '').trim();
    if (findByEmail(email)) return { ok: false, error: 'Email này đã được đăng ký.' };
    const acc = {
      id: 'u-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name, email: norm(email), password: String(password), role: 'user', created: new Date().toISOString()
    };
    if (!write(K_ACC, stored().concat(acc))) return { ok: false, error: 'Không thể lưu tài khoản.' };
    return { ok: true, user: pub(acc) };
  }

  function login(email, password) {
    const acc = findByEmail(email);
    if (!acc || acc.password !== password) return { ok: false, error: 'Email hoặc mật khẩu không đúng.' };
    write(K_SESSION, { email: acc.email });
    return { ok: true, user: pub(acc) };
  }

  function logout() { try { localStorage.removeItem(K_SESSION); } catch (e) {} }

  const list = () => all().map(pub);

  function remove(id) {
    const me = needAdmin();
    if (!me) return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
    const t = stored().find(a => a.id === id);
    if (!t) return { ok: false, error: 'Không thể xóa tài khoản này.' };
    if (t.email === me.email) return { ok: false, error: 'Bạn không thể xóa chính mình.' };
    write(K_ACC, stored().filter(a => a.id !== id));
    return { ok: true };
  }

  function setRole(id, role) {
    const me = needAdmin();
    if (!me) return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
    if (!['admin', 'user'].includes(role)) return { ok: false, error: 'Vai trò không hợp lệ.' };
    const arr = stored();
    const t = arr.find(a => a.id === id);
    if (!t) return { ok: false, error: 'Không thể đổi vai trò tài khoản này.' };
    if (t.email === me.email) return { ok: false, error: 'Bạn không thể đổi vai trò của chính mình.' };
    t.role = role;
    write(K_ACC, arr);
    return { ok: true };
  }

  function updateName(name) {
    const me = current();
    if (!me) return { ok: false, error: 'Bạn chưa đăng nhập.' };
    name = String(name || '').trim();
    if (name.length < 2) return { ok: false, error: 'Vui lòng nhập họ và tên.' };
    const arr = stored();
    const t = arr.find(a => a.email === me.email);
    if (!t) return { ok: false, error: 'Tài khoản mẫu không thể chỉnh sửa.' };
    t.name = name;
    write(K_ACC, arr);
    return { ok: true };
  }

  window.Auth = { EMAIL_RE, register, login, logout, current, list, remove, setRole, updateName };
})();