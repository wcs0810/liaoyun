/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 后台登录页：管理员账号校验 + token 落地 + 跳转仪表盘（函数统一 wcs_admin_login_ 前缀）
   角色判断以后端返回的 user.role === 'admin' 为准，不再硬编码 username === 'admin' */

// 后台登录提交处理：先做前端格式校验，再请求登录接口，最后用后端返回的 role 判定是否有后台权限
// 入参 e 是表单 submit 事件对象，函数内会阻止默认提交改为异步请求
async function wcs_admin_login_submit(e) {
  e.preventDefault();
  const inputUser = document.querySelector('.wcs_login_user');
  const inputPass = document.querySelector('.wcs_login_pass');
  const btn = document.querySelector('.wcs_login_btn');
  const username = inputUser.value.trim();
  const password = inputPass.value;
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) { wcs_toast('用户名须为 3-16 位字母、数字或下划线'); return; }
  if (password.length < 6) { wcs_toast('密码长度至少 6 位'); return; }
  // 请求期间禁用按钮，防止连续点击发出多个登录请求
  btn.disabled = true;
  const res = await wcs_api('/api/user/login', { method: 'POST', body: { username: username, password: password } });
  // 无论成功失败都恢复按钮，避免失败后按钮一直是灰的
  btn.disabled = false;
  if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '登录失败'); return; }
  /* 角色校验：以 DB wcs_role 字段为准，防止用普通账号误入后台 */
  if (!res.data.user || res.data.user.role !== 'admin') {
    // 普通账号即使密码正确也不发 token，这里清一次登录态保证前台后台状态不串
    wcs_logout();
    wcs_toast('该账号无后台管理权限');
    return;
  }
  // 校验通过才真正落地登录态：令牌 + 用户快照供后续接口带 Authorization 头
  wcs_setToken(res.data.token);
  wcs_setUser(res.data.user);
  wcs_toast('管理员登录成功');
  // 稍等提示显示完再跳转，避免页面立刻刷新导致提示看不到
  setTimeout(function () { location.replace('index.html'); }, 300);
}

// 绑定登录表单的提交事件（登录页只有一个 .wcs_login_form）
function wcs_admin_login_init() {
  document.querySelector('.wcs_login_form').addEventListener('submit', wcs_admin_login_submit);
}

// DOM 就绪后初始化：此时表单节点已经解析完成，可以安全绑定事件
document.addEventListener('DOMContentLoaded', wcs_admin_login_init);
