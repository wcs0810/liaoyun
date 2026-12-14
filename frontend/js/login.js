/**
 * 辽韵 · 辽宁文化互动体验应用 —— 登录页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：表单校验（正则）、登录接口、token 本地存储（登录态保持）
 */
'use strict';

(function () {
  // 前端表单校验：只用正则做"格式"预检查，真正的账号密码校验仍由后端完成
  // 用户名 3-16 位字母数字下划线，密码至少 6 位；不合法时给对应输入框加红框样式
  // 返回 true 表示可以提交，false 表示已标红、应阻止提交
  function wcs_validate(form) {
    const u = form.username.value.trim();
    const p = form.password.value;
    let ok = true;
    // 用第 1、2 个 .wcs_form_group 分别对应用户名、密码，便于定位要标红的输入框
    const g1 = form.querySelectorAll('.wcs_form_group')[0];
    const g2 = form.querySelectorAll('.wcs_form_group')[1];
    // 每次校验先清除上次的红框，避免用户改正后仍然显示错误
    g1.classList.remove('wcs_invalid'); g2.classList.remove('wcs_invalid');
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(u)) { g1.classList.add('wcs_invalid'); ok = false; }
    if (p.length < 6) { g2.classList.add('wcs_invalid'); ok = false; }
    return ok;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.wcs_auth_form');
    form.addEventListener('submit', async (e) => {
      // 阻止表单默认提交（会导致整页刷新），改由 fetch 异步登录
      e.preventDefault();
      if (!wcs_validate(form)) return;
      // 提交期间禁用按钮并改文案，防止用户重复点击产生多次请求
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = '登录中…';
      const r = await wcs_api('/api/user/login', {
        method: 'POST',
        body: { username: form.username.value.trim(), password: form.password.value },
      });
      // 无论成功失败都先恢复按钮状态，避免失败后按钮一直是禁用态
      btn.disabled = false; btn.textContent = '登 录';
      if (r.code === 0) {
        // 登录成功：令牌与用户信息都写入 localStorage，刷新页面后仍然是登录态
        wcs_setToken(r.data.token);
        wcs_setUser(r.data.user);
        wcs_toast('登录成功');
        /* 登录后按角色跳默认首页：admin 进后台仪表盘，user 进个人中心 */
        setTimeout(function () {
          if (r.data.user && r.data.user.role === 'admin') {
            location.href = '/admin/index.html';
          } else {
            // 若从 premium.html 跳来的，登录后回带 #profile 的 premium 页，否则去普通个人中心
            location.href = wcs_query('from') === 'premium' ? 'premium.html#profile' : 'profile.html';
          }
        }, 600);
      } else {
        // 后端 code 非 0：把后端给的提示（如"用户名或密码错误"）原样提示给用户
        wcs_toast(r.msg || '登录失败');
      }
    });
  });
})();
