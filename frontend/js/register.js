/**
 * 辽韵 · 辽宁文化互动体验应用 —— 注册页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：表单校验（正则 + 二次密码确认）、注册接口
 */
'use strict';

(function () {
  function wcs_validate(form) {
    const u = form.username.value.trim();
    const p = form.password.value;
    const c = form.confirm.value;
    const groups = form.querySelectorAll('.wcs_form_group');
    groups.forEach((g) => g.classList.remove('wcs_invalid'));
    let ok = true;
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(u)) { groups[0].classList.add('wcs_invalid'); ok = false; }
    if (p.length < 6) { groups[2].classList.add('wcs_invalid'); ok = false; }
    if (p !== c) { groups[3].classList.add('wcs_invalid'); ok = false; }
    return ok;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('.wcs_auth_form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!wcs_validate(form)) return;
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; btn.textContent = '注册中…';
      const r = await wcs_api('/api/user/register', {
        method: 'POST',
        body: {
          username: form.username.value.trim(),
          nickname: form.nickname.value.trim(),
          password: form.password.value,
        },
      });
      btn.disabled = false; btn.textContent = '注 册';
      if (r.code === 0) {
        wcs_toast('注册成功，即将跳转登录');
        setTimeout(() => location.href = 'login.html', 800);
      } else {
        wcs_toast(r.msg || '注册失败');
      }
    });
  });
})();
