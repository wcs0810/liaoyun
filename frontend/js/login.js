/**
 * 辽韵 · 辽宁文化互动体验应用 —— 登录页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：表单校验（正则）、登录接口、token 本地存储（登录态保持）
 */
'use strict';

(function () {
  function wcs_validate(form) {
    const u = form.username.value.trim();
    const p = form.password.value;
    let ok = true;
    const g1 = form.querySelectorAll('.wcs_form_group')[0];
    const g2 = form.querySelectorAll('.wcs_form_group')[1];
    g1.classList.remove('wcs_invalid'); g2.classList.remove('wcs_invalid');
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(u)) { g1.classList.add('wcs_invalid'); ok = false; }
    if (p.length < 6) { g2.classList.add('wcs_invalid'); ok = false; }
    return ok;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.wcs_auth_form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!wcs_validate(form)) return;
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = '登录中…';
      const r = await wcs_api('/api/user/login', {
        method: 'POST',
        body: { username: form.username.value.trim(), password: form.password.value },
      });
      btn.disabled = false; btn.textContent = '登 录';
      if (r.code === 0) {
        wcs_setToken(r.data.token);
        wcs_setUser(r.data.user);
        wcs_toast('登录成功');
        /* 登录后按角色跳默认首页：admin 进后台仪表盘，user 进个人中心 */
        setTimeout(function () {
          if (r.data.user && r.data.user.role === 'admin') {
            location.href = '/admin/index.html';
          } else {
            location.href = wcs_query('from') === 'premium' ? 'premium.html#profile' : 'profile.html';
          }
        }, 600);
      } else {
        wcs_toast(r.msg || '登录失败');
      }
    });
  });
})();
