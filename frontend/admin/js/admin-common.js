/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 后台公共逻辑：登录态校验、顶栏渲染、退出登录、通用请求封装（函数统一 wcs_admin_ 前缀） */

const wcs_admin_nav = [
  { key: 'index', label: '仪表盘', href: 'index.html' },
  { key: 'contents', label: '内容管理', href: 'contents.html' },
  { key: 'categories', label: '分类管理', href: 'categories.html' },
  { key: 'users', label: '用户管理', href: 'users.html' },
];

/* 登录态 + 角色校验：无 token 或角色非 admin 均回登录页
   （服务端另有 Cookie + role 双重拦截作为最终防线） */
function wcs_admin_guard() {
  const token = wcs_getToken();
  const user = wcs_getUser();
  if (!token || !user) {
    wcs_toast('请先登录管理员账号');
    location.replace('login.html');
    return false;
  }
  if (user.role !== 'admin') {
    wcs_toast('当前账号无管理员权限');
    /* 普通用户误入后台：清掉本地登录态，避免前端继续显示"已登录" */
    wcs_logout();
    location.replace('../premium.html');
    return false;
  }
  return true;
}

/* 请求封装：401 统一回登录页；403 说明 token 对应角色不是 admin */
async function wcs_admin_api(path, options) {
  const res = await wcs_api(path, options);
  if (res && res.code === 401) {
    location.replace('login.html');
  } else if (res && res.code === 403) {
    wcs_toast(res.msg || '无权限访问');
    wcs_logout();
    location.replace('../premium.html');
  }
  return res;
}

/* 顶栏：品牌 + 四个模块入口 + 当前管理员 + 退出 */
function wcs_admin_renderTopbar(active) {
  const host = document.querySelector('.wcs_topbar_host');
  if (!host) return;
  const u = wcs_getUser() || {};
  const links = wcs_admin_nav.map(function (n) {
    return '<a class="wcs_topbar_link' + (n.key === active ? ' is_on' : '') + '" href="' + n.href + '">' + n.label + '</a>';
  }).join('');
  host.innerHTML =
    '<div class="wcs_topbar">' +
      '<div class="wcs_topbar_brand">辽韵 · 后台</div>' +
      '<nav class="wcs_topbar_links">' + links + '</nav>' +
      '<span class="wcs_topbar_user">' + wcs_esc(u.nickname || u.username || '管理员') + '</span>' +
      '<button type="button" class="wcs_btn wcs_btn_ghost wcs_btn_sm wcs_topbar_logout">退出</button>' +
    '</div>';
  host.querySelector('.wcs_topbar_logout').addEventListener('click', function () {
    wcs_logout();
    location.replace('login.html');
  });
}

/* 页面初始化：校验登录态 → 渲染顶栏 */
function wcs_admin_init(active) {
  if (!wcs_admin_guard()) return false;
  wcs_admin_renderTopbar(active);
  return true;
}
