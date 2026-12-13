/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 后台登录页：管理员账号校验 + token 落地 + 跳转仪表盘（函数统一 wcs_admin_login_ 前缀）
   角色判断以后端返回的 user.role === 'admin' 为准，不再硬编码 username === 'admin' */

async function wcs_admin_login_submit(e) {
  e.preventDefault();
  const inputUser = document.querySelector('.wcs_login_user');
  const inputPass = document.querySelector('.wcs_login_pass');
  const btn = document.querySelector('.wcs_login_btn');
  const username = inputUser.value.trim();
  const password = inputPass.value;
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) { wcs_toast('用户名须为 3-16 位字母、数字或下划线'); return; }
  if (password.length < 6) { wcs_toast('密码长度至少 6 位'); return; }
  btn.disabled = true;
  const res = await wcs_api('/api/user/login', { method: 'POST', body: { username: username, password: password } });
  btn.disabled = false;
  if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '登录失败'); return; }
  /* 角色校验：以 DB wcs_role 字段为准，防止用普通账号误入后台 */
  if (!res.data.user || res.data.user.role !== 'admin') {
    wcs_logout();
    wcs_toast('该账号无后台管理权限');
    return;
  }
  wcs_setToken(res.data.token);
  wcs_setUser(res.data.user);
  wcs_toast('管理员登录成功');
  setTimeout(function () { location.replace('index.html'); }, 300);
}

function wcs_admin_login_init() {
  document.querySelector('.wcs_login_form').addEventListener('submit', wcs_admin_login_submit);
}

document.addEventListener('DOMContentLoaded', wcs_admin_login_init);
