/**
 * 辽韵 · 辽宁文化互动体验应用 —— 个人中心脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：登录态保持（localStorage）、用户信息展示、收藏列表、退出登录、AI 助手（LLM）
 */
'use strict';

(function () {
  function wcs_getFavs() {
    try { return JSON.parse(localStorage.getItem(wcs_storageKey('favs')) || '[]'); } catch { return []; }
  }
  async function wcs_loadFavDetail(ids) {
    const out = [];
    for (const id of ids) {
      const r = await wcs_api('/api/content/detail?id=' + id);
      if (r.code === 0) out.push(r.data);
    }
    return out;
  }

  async function wcs_render() {
    const el = document.querySelector('.wcs_profile');
    if (!wcs_isLogin()) {
      el.innerHTML =
        '<div class="wcs_empty">' + wcs_icon('user') + '<div>尚未登录</div>' +
        '<a class="wcs_btn wcs_btn_primary" href="login.html" style="margin-top:14px;">去登录</a></div>';
      return;
    }
    const user = wcs_getUser() || { nickname: '用户', username: '—' };
    let html =
      '<div class="wcs_card" style="text-align:center;">' +
      wcs_icon('user', 'wcs_icon') +
      '<div class="wcs_card_title" style="margin-top:8px;">' + wcs_esc(user.nickname || user.username) + '</div>' +
      '<div class="wcs_card_text">账号：' + wcs_esc(user.username) + '</div>' +
      '</div>';

    html +=
      '<a class="wcs_card wcs_row" href="search.html">' + wcs_icon('search') +
      '<div class="wcs_row_body"><div class="wcs_row_title">浏览搜索</div><div class="wcs_row_text">搜索辽宁文化内容</div></div></a>';

    html +=
      '<a class="wcs_card wcs_row" href="about.html">' + wcs_icon('info') +
      '<div class="wcs_row_body"><div class="wcs_row_title">关于辽韵</div><div class="wcs_row_text">项目介绍与技术说明</div></div></a>';

    html += '<button class="wcs_card wcs_row" style="width:100%;" id="wcs_ai_open_btn">' +
      wcs_icon('chat') +
      '<div class="wcs_row_body" style="text-align:left;"><div class="wcs_row_title">AI 文化助手</div><div class="wcs_row_text">向大模型提问辽宁文化知识</div></div></button>';

    const favs = wcs_getFavs();
    html += '<div class="wcs_section_title">我的收藏（' + favs.length + '）</div>';
    if (favs.length) {
      const items = await wcs_loadFavDetail(favs);
      items.forEach((it) => {
        html += '<a class="wcs_card wcs_row" href="detail.html?id=' + it.id + '">' +
          '<img class="wcs_row_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '">' +
          '<div class="wcs_row_body"><div class="wcs_row_title">' + wcs_esc(it.title) + '</div>' +
          '<div class="wcs_row_text">' + wcs_esc(it.intro) + '</div></div></a>';
      });
    } else {
      html += '<div class="wcs_empty">暂无收藏，去详情页点击爱心收藏吧</div>';
    }

    html += '<button class="wcs_btn wcs_btn_danger wcs_btn_block" style="margin-top:16px;" id="wcs_logout_btn">退出登录</button>';

    // AI 对话框
    html +=
      '<div class="wcs_modal_mask">' +
      '<div class="wcs_modal">' +
      '<div class="wcs_modal_title">AI 文化助手</div>' +
      '<div class="wcs_ai_chat" style="max-height:300px;overflow-y:auto;font-size:13px;line-height:1.7;"></div>' +
      '<div class="wcs_search_input_wrap" style="margin-top:12px;">' +
      '<input class="wcs_search_input" id="wcs_ai_input" placeholder="输入问题，如：介绍沈阳故宫">' +
      '<button class="wcs_btn wcs_btn_primary wcs_btn_sm" id="wcs_ai_ask_btn">提问</button>' +
      '</div>' +
      '<div class="wcs_modal_actions"><button class="wcs_btn wcs_btn_ghost wcs_btn_sm" id="wcs_ai_close_btn">关闭</button></div>' +
      '</div></div>';

    el.innerHTML = html;

    document.getElementById('wcs_logout_btn').addEventListener('click', () => {
      wcs_logout();
      wcs_toast('已退出登录');
      setTimeout(() => location.reload(), 500);
    });
    const mask = el.querySelector('.wcs_modal_mask');
    el.querySelector('#wcs_ai_open_btn').addEventListener('click', () => mask.classList.add('wcs_show'));
    el.querySelector('#wcs_ai_close_btn').addEventListener('click', () => mask.classList.remove('wcs_show'));
    el.querySelector('#wcs_ai_ask_btn').addEventListener('click', () => wcs_askAI());
    el.querySelector('#wcs_ai_input').addEventListener('keydown', (e) => { if (e.key === 'Enter') wcs_askAI(); });
  }

  async function wcs_askAI() {
    const input = document.getElementById('wcs_ai_input');
    const chat = document.querySelector('.wcs_ai_chat');
    const q = (input.value || '').trim();
    if (!q) return;
    chat.innerHTML += '<div style="color:#d4a574;margin-bottom:6px;">我：' + wcs_esc(q) + '</div>';
    input.value = '';
    chat.innerHTML += '<div style="color:rgba(245,240,232,.5);">AI 思考中…</div>';
    const r = await wcs_api('/api/ai/chat', { method: 'POST', body: { question: q } });
    const pending = chat.querySelector('div:last-child');
    if (pending && pending.textContent === 'AI 思考中…') pending.remove();
    const answer = r.code === 0 ? r.data.answer : (r.msg || 'AI 暂时不可用');
    chat.innerHTML += '<div style="margin-bottom:10px;color:rgba(245,240,232,.85);">AI：' + wcs_esc(answer) + '</div>';
    chat.scrollTop = chat.scrollHeight;
  }

  document.addEventListener('DOMContentLoaded', wcs_render);
})();
