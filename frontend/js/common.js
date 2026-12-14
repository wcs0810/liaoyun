/**
 * 辽韵 · 辽宁文化互动体验应用 —— 公共脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 职责：SVG 图标注入、统一 fetch 封装、登录态与鉴权、公共布局渲染、Toast
 * 命名约定：所有变量/函数以 wcs_ 开头
 */
'use strict';

/* ============ 本地 SVG 图标雪碧图（iconfont 方案） ============ */
/* 图标源文件：fonts/iconfont.svg（与下方内联兜底内容同源）。
   首屏先用内联兜底即时可用，随后以 iconfont.svg 的实际内容为准同步，
   保证资产文件被真正引用；file:// 直接打开或文件缺失时保留兜底不影响显示。 */
const wcs_js_base = (document.currentScript && document.currentScript.src)
  ? document.currentScript.src.replace(/[^/]*$/, '')
  : '';
const wcs_ICON_SPRITE = `
<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
  <symbol id="wcs_ic-home" viewBox="0 0 24 24"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z"/></symbol>
  <symbol id="wcs_ic-grid" viewBox="0 0 24 24"><path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z"/></symbol>
  <symbol id="wcs_ic-search" viewBox="0 0 24 24"><path d="M15.5 14h-.79l-.28-.27a6.5 6.5 0 1 0-.7.7l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0A4.5 4.5 0 1 1 14 9.5 4.5 4.5 0 0 1 9.5 14z"/></symbol>
  <symbol id="wcs_ic-user" viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></symbol>
  <symbol id="wcs_ic-heart" viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-10-9.3C.3 8.6 2.2 5 5.5 5 7.4 5 9 6 12 8c3-2 4.6-3 6.5-3 3.3 0 5.2 3.6 3.5 6.7C19.5 16.4 12 21 12 21z"/></symbol>
  <symbol id="wcs_ic-location" viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></symbol>
  <symbol id="wcs_ic-back" viewBox="0 0 24 24"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></symbol>
  <symbol id="wcs_ic-right" viewBox="0 0 24 24"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z"/></symbol>
  <symbol id="wcs_ic-star" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27z"/></symbol>
  <symbol id="wcs_ic-clock" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm4.2 14.2L11 13V7h1.5v5.2l4.5 2.7-.8 1.3z"/></symbol>
  <symbol id="wcs_ic-eye" viewBox="0 0 24 24"><path d="M12 4.5C7 4.5 2.7 7.6 1 12c1.7 4.4 6 7.5 11 7.5s9.3-3.1 11-7.5c-1.7-4.4-6-7.5-11-7.5zm0 12.5a5 5 0 1 1 5-5 5 5 0 0 1-5 5zm0-8a3 3 0 1 0 3 3 3 3 0 0 0-3-3z"/></symbol>
  <symbol id="wcs_ic-plus" viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></symbol>
  <symbol id="wcs_ic-edit" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></symbol>
  <symbol id="wcs_ic-trash" viewBox="0 0 24 24"><path d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></symbol>
  <symbol id="wcs_ic-logout" viewBox="0 0 24 24"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5-5-5zM4 5h8V3H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8v-2H4V5z"/></symbol>
  <symbol id="wcs_ic-info" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-6h2zm0-8h-2V7h2z"/></symbol>
  <symbol id="wcs_ic-chat" viewBox="0 0 24 24"><path d="M20 2H4a2 2 0 0 0-2 2v18l4-4h14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2z"/></symbol>
  <symbol id="wcs_ic-fire" viewBox="0 0 24 24"><path d="M12 2s-5 4.5-5 10a5 5 0 0 0 10 0c0-1.5-.5-3-1.2-4.2-.6 1-1.6 1.7-2.8 1.7C11 9.5 10 8.5 10 6c0-1.5.5-3 2-4z"/></symbol>
  <symbol id="wcs_ic-dashboard" viewBox="0 0 24 24"><path d="M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z"/></symbol>
  <symbol id="wcs_ic-folder" viewBox="0 0 24 24"><path d="M10 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></symbol>
  <symbol id="wcs_ic-image" viewBox="0 0 24 24"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></symbol>
</svg>`;

// 生成一个图标标签：name 是雪碧图 symbol 的后缀（'home' 对应 #wcs_ic-home）
// cls 可选自定义 class，不传时默认 wcs_icon，保证全站图标尺寸与配色一致
// 返回 HTML 字符串，方便直接拼进模板，不用每处重复写 svg/use 标签
function wcs_icon(name, cls) {
  const c = cls ? ' class="' + cls + '"' : ' class="wcs_icon"';
  return '<svg' + c + '><use href="#wcs_ic-' + name + '"></use></svg>';
}

// 把图标雪碧图注入页面，整页只执行一次（已有 .wcs_sprite_host 就直接返回）
// 先写入内联兜底内容，让首屏图标立即可见；随后异步读取 fonts/iconfont.svg，
// 拿到含 symbol 的真实内容再覆盖，确保资产文件被真正引用
// fetch 失败（file:// 直接打开或文件缺失）时静默忽略，兜底内容照常显示
function wcs_injectSprite() {
  if (document.querySelector('.wcs_sprite_host')) return;
  const host = document.createElement('div');
  host.className = 'wcs_sprite_host';
  host.style.display = 'none';
  host.innerHTML = wcs_ICON_SPRITE;
  document.body.appendChild(host);
  fetch(wcs_js_base + '../fonts/iconfont.svg')
    .then((r) => (r.ok ? r.text() : ''))
    .then((svg) => { if (svg && svg.indexOf('<symbol') > -1) host.innerHTML = svg; })
    .catch(() => {});
}

/* ============ 登录态与令牌 ============ */
// localStorage 键名约定（刷新页面后登录态得以保持）：
// wcs_token 后端签发的令牌，请求时放进 Authorization: Bearer 头
// wcs_user  用户信息快照（id/username/nickname/role），仅用于界面展示
/* 读令牌；未登录返回空串，方便直接拼请求头而不用判空 */
function wcs_getToken() { return localStorage.getItem('wcs_token') || ''; }
/* 登录成功后写入令牌 */
function wcs_setToken(t) { localStorage.setItem('wcs_token', t); }
/* 读用户快照；JSON 被手工改坏时 catch 返回 null，避免整页脚本抛错中断 */
function wcs_getUser() {
  try { return JSON.parse(localStorage.getItem('wcs_user') || 'null'); } catch { return null; }
}
function wcs_setUser(u) { localStorage.setItem('wcs_user', JSON.stringify(u)); }
/* 是否已登录：只看本地有没有令牌；令牌有效性由后端校验，这里的判断仅用于界面提示 */
function wcs_isLogin() { return !!wcs_getToken(); }
/* 角色判断（以 localStorage 中后端下发的 role 为准；伪造无效，后端会二次校验） */
function wcs_getRole() {
  const u = wcs_getUser();
  return u && u.role ? u.role : 'user';
}
function wcs_isAdmin() { return wcs_getRole() === 'admin'; }
/* 退出登录：先通知后端注销令牌并清除管理员 Cookie，再清理本地登录态 */
function wcs_logout() {
  const token = wcs_getToken();
  localStorage.removeItem('wcs_token');
  localStorage.removeItem('wcs_user');
  if (token) {
    // 先清本地再通知后端：注销请求失败（断网/后端未启动）也不影响前端立即退出
    fetch('/api/user/logout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } }).catch(() => {});
  }
}

/* ============ 未登录写操作拦截 ============ */
/* 任何需要登录才能产生"用户归属"的数据写入（打卡/收藏/修复归档/测验等），
   必须先走这个守卫；未登录时返回 false，调用方据此阻止 localStorage.setItem 写入。
   msg：弹窗提示；link：可选，点击跳转登录页。 */
function wcs_needLogin(msg) {
  if (wcs_isLogin()) return true;
  wcs_toast(msg || '请先登录后再操作');
  return false;
}

/* ============ 全局路由守卫 ============ */
/* role 参数：
   null / 'public' — 不强制登录，但 admin 已登录访问普通页面仍会被拦
   'user'          — 仅允许已登录（user 或 admin 均可进）
   'admin'         — 仅允许 admin
   自动判断当前页面是否属于 /admin/ 后台（路径以 /admin 或 /admin/ 开头或包含 admin/ 片段） */
// 判断路径是否属于管理后台：先把反斜杠统一成 / 再转小写，然后匹配独立的 admin 路径段，
// 兼容 /admin/index.html、../admin/js/x.js 以及 Windows 风格的 \admin\ 写法
function wcs_isAdminPath(path) {
  var p = (path || location.pathname).replace(/\\/g, '/').toLowerCase();
  return /(^|\/)admin(\/|$)/.test(p);
}
function wcs_guard(role) {
  var path = location.pathname + location.search;
  var isAdminPath = wcs_isAdminPath(path);
  var isLoginPage = /(^|\/)(login|register)\.html$/i.test(path);
  var token = wcs_getToken();
  var user = wcs_getUser();
  var currentRole = wcs_getRole();
  /* 令牌与用户快照都在才算已登录，只有其一说明本地数据被清了一半，按未登录处理 */
  var loggedIn = !!(token && user);

  /* —— admin 已登录却跑到普通前台页面：直接踢回后台仪表盘 —— */
  if (loggedIn && currentRole === 'admin' && !isAdminPath && !isLoginPage) {
    wcs_toast('管理员账号请从后台入口登录');
    setTimeout(function () { location.replace('/admin/index.html'); }, 400);
    return false;
  }

  /* —— 普通用户已登录却跑到 admin 后台页面：踢回 premium.html 并清本地登录态 —— */
  if (loggedIn && currentRole !== 'admin' && isAdminPath) {
    wcs_toast('当前账号无管理员权限');
    wcs_logout();
    setTimeout(function () { location.replace('../premium.html'); }, 400);
    return false;
  }

  /* —— role='admin' 显式守卫：无 token 或非 admin —— */
  if (role === 'admin') {
    if (!loggedIn) {
      wcs_toast('请先登录管理员账号');
      location.replace('/admin/login.html?from=' + encodeURIComponent(path));
      return false;
    }
    if (currentRole !== 'admin') {
      wcs_toast('当前账号无管理员权限');
      wcs_logout();
      setTimeout(function () { location.replace('/admin/login.html'); }, 400);
      return false;
    }
  }

  /* —— role='user' 显式守卫：必须已登录 —— */
  if (role === 'user' && !loggedIn) {
    wcs_toast('请先登录');
    location.replace(isAdminPath ? '/admin/login.html?from=' + encodeURIComponent(path) : 'login.html?from=' + encodeURIComponent(path));
    return false;
  }

  /* —— 已登录却还停在登录/注册页：自动跳转到该角色的默认首页 —— */
  if (loggedIn && isLoginPage) {
    if (currentRole === 'admin') location.replace('/admin/index.html');
    else location.replace('profile.html');
    return false;
  }

  return true;
}

/* ============ 统一 fetch 封装（响应格式 {code,msg,data}） ============ */
/* 服务器返回的数据与错误信息同时输出到浏览器控制台，便于调试 */
// 入参 path：/api/ 开头的接口路径；options：{ method, body }，body 会自动 JSON.stringify
// 返回后端统一结构 { code, msg, data }：code=0 成功、非 0 为业务错误、-1 为网络异常兜底，
// 因此调用方只判断 code 即可，不必自己写 try/catch
async function wcs_api(path, options = {}) {
  const opts = {
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json' },
  };
  const token = wcs_getToken();
  if (token) opts.headers['Authorization'] = 'Bearer ' + token;
  if (options.body) opts.body = JSON.stringify(options.body);
  let json;
  try {
    const res = await fetch(path, opts);
    json = await res.json();
  } catch (e) {
    console.error('[API 请求失败]', path, e);
    return { code: -1, msg: '网络请求失败', data: null };
  }
  console.log('[API]', opts.method, path, json);
  if (json.code === 401) {
    /* 401 表示令牌过期或无效：直接清空本地登录态，停在个人中心则跳回登录页 */
    console.error('[API 未登录]', path, json.msg);
    wcs_logout();
    if (location.pathname.endsWith('/profile.html')) location.href = 'login.html';
    return json;
  }
  if (json.code !== 0) console.error('[API 业务错误]', path, json.code, json.msg);
  return json;
}

/* ============ 工具函数 ============ */
/* 取地址栏查询参数：detail.html?id=3 → wcs_query('id') 得到 '3'，不存在返回 null */
function wcs_query(key) { return new URLSearchParams(location.search).get(key); }
// HTML 转义：把 & < > " ' 转成实体。凡是要拼进 innerHTML 的文本（数据库内容、用户输入）
// 都必须先过这个函数，否则标题里的 < 会被当成标签解析，形成 XSS 注入点
function wcs_esc(s) {
  // null/undefined 统一当空串处理，避免页面上显示 "null" 字样
  return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[m]));
}
// 轻提示：复用页面中唯一的 .wcs_toast 节点，没有就现建一个挂到 body 上
// requestAnimationFrame 让显示类在下一帧才加上，保证 CSS 过渡动画能触发
// 每次调用都重置定时器，连续弹提示不会相互打断，2.2 秒后自动收起
function wcs_toast(msg) {
  let t = document.querySelector('.wcs_toast');
  if (!t) { t = document.createElement('div'); t.className = 'wcs_toast'; document.body.appendChild(t); }
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.add('wcs_show'));
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('wcs_show'), 2200);
}

/* ============ 底部导航渲染 ============ */
// 渲染底部导航：active 传入当前页的 key（index/list/search/profile），命中项加高亮类
// 返回 HTML 字符串，由各页面插入自己的容器，避免每页重复写五个 a 标签
function wcs_renderNav(active) {
  const items = [
    { key: 'index', name: 'home', label: '首页', href: 'index.html' },
    { key: 'list', name: 'grid', label: '列表', href: 'list.html' },
    { key: 'search', name: 'search', label: '搜索', href: 'search.html' },
    { key: 'profile', name: 'user', label: '我的', href: 'profile.html' },
  ];
  let html = '<nav class="wcs_bottomnav">';
  items.forEach((it) => {
    const act = it.key === active ? ' wcs_active' : '';
    html += '<a class="wcs_navitem' + act + '" href="' + it.href + '">' +
      wcs_icon(it.name) + '<span class="wcs_navlabel">' + it.label + '</span></a>';
  });
  html += '</nav>';
  return html;
}

/* ============ 页头渲染 ============ */
// 渲染页头：title 转义后再输出；opt.back 为真时出现返回按钮（走 history.back）
// opt.right 允许传任意右侧 HTML（如收藏按钮），属于调用方可控内容，这里不再转义
function wcs_renderHeader(title, opt) {
  opt = opt || {};
  let html = '<header class="wcs_header">';
  if (opt.back) {
    html += '<button class="wcs_header_back" onclick="history.back()">' + wcs_icon('back') + '</button>';
  }
  html += '<div class="wcs_header_title">' + wcs_esc(title) + '</div>';
  if (opt.right) html += opt.right;
  html += '</header>';
  return html;
}

/* ============ 页脚渲染 ============ */
/* 渲染页脚：底部版权与作者信息，统一由公共脚本产出，保证全站页脚一致 */
function wcs_renderFooter() {
  return '<footer class="wcs_footer">' +
    '<div class="wcs_brand">辽韵 · 辽宁文化互动体验应用</div>' +
    '<div>传承 · 智绘 · 融合 ｜ 学号姓名 810-wcs</div>' +
    '<div>本网站为课程实验作品，图片素材均为本地资源</div>' +
    '</footer>';
}

/* ============ 初始化 ============ */
/* 注入图标雪碧图要在 DOM 就绪后执行，此时 document.body 才存在 */
document.addEventListener('DOMContentLoaded', wcs_injectSprite);
/* 页面加载即启用角色守卫：admin 锁后台、普通用户锁前台、未登录自动回登录页 */
document.addEventListener('DOMContentLoaded', function () { wcs_guard(); });
