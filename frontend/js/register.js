/**
 * 辽韵 · 辽宁文化互动体验应用 —— 注册页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：表单校验（正则 + 二次密码确认）、注册接口
 */
'use strict';

(function () {
  // 注册表单校验：用户名格式、密码长度、两次密码是否一致
  // 返回 true 表示通过；不通过时给对应输入框加 wcs_invalid 红框并阻止提交
  function wcs_validate(form) {
    const u = form.username.value.trim();
    const p = form.password.value;
    const c = form.confirm.value;
    // 注册表单的字段顺序是：用户名、昵称、密码、确认密码，所以下标 0/2/3 分别对应三处校验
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
      // 拦截默认提交，改为异步调用注册接口，避免整页刷新丢失已填内容
      e.preventDefault();
      if (!wcs_validate(form)) return;
      // 请求期间禁用按钮，防止重复提交产生多条重复账号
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
      // 请求结束后恢复按钮，成功失败都要恢复，否则失败时按钮一直灰着
      btn.disabled = false; btn.textContent = '注 册';
      if (r.code === 0) {
        // 注册接口不返回令牌，因此提示用户去登录页手动登录
        wcs_toast('注册成功，即将跳转登录');
        setTimeout(() => location.href = 'login.html', 800);
      } else {
        // 常见失败：用户名已存在，直接用后端返回的 msg 提示
        wcs_toast(r.msg || '注册失败');
      }
    });
  });
})();
