/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 后台公共逻辑：登录态校验、顶栏渲染、退出登录、通用请求封装（函数统一 wcs_admin_ 前缀） */

// 后台四个模块的导航配置：key 与页面文件名一一对应，
// 渲染顶栏时传 active=key 决定哪一项高亮（is_on 类）
const wcs_admin_nav = [
  { key: 'index', label: '仪表盘', href: 'index.html' },
  { key: 'contents', label: '内容管理', href: 'contents.html' },
  { key: 'categories', label: '分类管理', href: 'categories.html' },
  { key: 'users', label: '用户管理', href: 'users.html' },
];

/* 登录态 + 角色校验：无 token 或角色非 admin 均回登录页
   （服务端另有 Cookie + role 双重拦截作为最终防线） */
// 返回 true 表示校验通过、可以继续渲染页面；返回 false 表示已经在跳转，调用方要立即 return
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
// 在公共 wcs_api 之上再包一层，把后台特有的两种鉴权错误集中处理，
// 各页面写业务代码时就不用重复判断 401/403
async function wcs_admin_api(path, options) {
  const res = await wcs_api(path, options);
  if (res && res.code === 401) {
    // 令牌过期/未登录：直接回后台登录页，不做任何提示停留
    location.replace('login.html');
  } else if (res && res.code === 403) {
    // 403 是"登录了但不是管理员"：先清登录态再踢回前台，避免一直带着无效令牌请求
    wcs_toast(res.msg || '无权限访问');
    wcs_logout();
    location.replace('../premium.html');
  }
  return res;
}

/* 顶栏：品牌 + 四个模块入口 + 当前管理员 + 退出 */
// 顶栏是四个后台页面共用的，所以按配置数组动态生成链接，避免每个 HTML 各写一份
// active 传入当前模块 key，对应链接加 is_on 类做高亮
function wcs_admin_renderTopbar(active) {
  const host = document.querySelector('.wcs_topbar_host');
  // 页面上没有预留容器时直接跳过，防止空指针报错
  if (!host) return;
  // 昵称/用户名来自后端用户信息，拼进 HTML 前必须转义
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
  // 退出按钮是刚渲染出来的节点，必须在 innerHTML 赋值之后再绑定事件
  host.querySelector('.wcs_topbar_logout').addEventListener('click', function () {
    wcs_logout();
    location.replace('login.html');
  });
}

/* 页面初始化：校验登录态 → 渲染顶栏 */
// 每个后台页面在 DOMContentLoaded 时先调用它：返回 false 就说明已被踢回登录页，
// 页面应立刻停止后续的数据请求，避免带着无效令牌打一堆接口
function wcs_admin_init(active) {
  if (!wcs_admin_guard()) return false;
  wcs_admin_renderTopbar(active);
  return true;
}
