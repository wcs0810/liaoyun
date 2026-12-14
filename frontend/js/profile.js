/**
 * 辽韵 · 辽宁文化互动体验应用 —— 个人中心脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：登录态保持（localStorage）、用户信息展示、收藏列表、退出登录、AI 助手（LLM）
 */
'use strict';

(function () {
  // 读收藏列表：键名由 wcs_storageKey('favs') 统一生成（与详情页写收藏时的键保持同一套规则）
  // 解析失败时返回空数组，保证一行坏数据不会让整个个人中心白屏
  function wcs_getFavs() {
    try { return JSON.parse(localStorage.getItem(wcs_storageKey('favs')) || '[]'); } catch { return []; }
  }
  // 批量把收藏的内容 id 换成完整内容对象：详情接口只能单条查，所以用 for...of 逐个 await
  // 串行请求顺序稳定、实现简单；某条查不到（已被删除）就跳过，不影响其他收藏的展示
  async function wcs_loadFavDetail(ids) {
    const out = [];
    for (const id of ids) {
      const r = await wcs_api('/api/content/detail?id=' + id);
      if (r.code === 0) out.push(r.data);
    }
    return out;
  }

  // 渲染整页个人中心：未登录只显示登录引导；已登录则拼出用户卡、功能入口、收藏列表与 AI 对话框，
  // 最后统一用 innerHTML 写入并绑定按钮事件
  async function wcs_render() {
    const el = document.querySelector('.wcs_profile');
    // 未登录分支：不请求任何需要鉴权的接口，只给一个"去登录"按钮
    if (!wcs_isLogin()) {
      el.innerHTML =
        '<div class="wcs_empty">' + wcs_icon('user') + '<div>尚未登录</div>' +
        '<a class="wcs_btn wcs_btn_primary" href="login.html" style="margin-top:14px;">去登录</a></div>';
      return;
    }
    // 本地用户信息可能缺失，给一份兜底数据，避免下面取值时出现 undefined
    const user = wcs_getUser() || { nickname: '用户', username: '—' };
    let html =
      '<div class="wcs_card" style="text-align:center;">' +
      wcs_icon('user', 'wcs_icon') +
      // 优先显示昵称，没有昵称就退回账号名；两者都来自数据库，必须转义
      '<div class="wcs_card_title" style="margin-top:8px;">' + wcs_esc(user.nickname || user.username) + '</div>' +
      '<div class="wcs_card_text">账号：' + wcs_esc(user.username) + '</div>' +
      '</div>';

    html +=
      '<a class="wcs_card wcs_row" href="search.html">' + wcs_icon('search') +
      '<div class="wcs_row_body"><div class="wcs_row_title">浏览搜索</div><div class="wcs_row_text">搜索辽宁文化内容</div></div></a>';

    html +=
      '<a class="wcs_card wcs_row" href="about.html">' + wcs_icon('info') +
      '<div class="wcs_row_body"><div class="wcs_row_title">关于辽韵</div><div class="wcs_row_text">项目介绍与技术说明</div></div></a>';

    // AI 助手入口：点击后展开页面底部那个遮罩弹窗（不是跳转页面）
    html += '<button class="wcs_card wcs_row" style="width:100%;" id="wcs_ai_open_btn">' +
      wcs_icon('chat') +
      '<div class="wcs_row_body" style="text-align:left;"><div class="wcs_row_title">AI 文化助手</div><div class="wcs_row_text">向大模型提问辽宁文化知识</div></div></button>';

    // 收藏区：标题里带上数量，0 条时给出引导文案而不是空白
    const favs = wcs_getFavs();
    html += '<div class="wcs_section_title">我的收藏（' + favs.length + '）</div>';
    if (favs.length) {
      // 收藏里只存了 id，展示前需要逐个查详情拿到标题、封面图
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

    // AI 对话框：默认隐藏，通过给遮罩加 wcs_show 类显示，输入框 + 提问/关闭按钮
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

    // 退出登录：清本地登录态 + 通知后端注销，再刷新页面回到未登录视图
    document.getElementById('wcs_logout_btn').addEventListener('click', () => {
      wcs_logout();
      wcs_toast('已退出登录');
      setTimeout(() => location.reload(), 500);
    });
    // 弹窗的显示/隐藏靠切换遮罩上的 wcs_show 类，具体过渡效果由 CSS 控制
    const mask = el.querySelector('.wcs_modal_mask');
    el.querySelector('#wcs_ai_open_btn').addEventListener('click', () => mask.classList.add('wcs_show'));
    el.querySelector('#wcs_ai_close_btn').addEventListener('click', () => mask.classList.remove('wcs_show'));
    el.querySelector('#wcs_ai_ask_btn').addEventListener('click', () => wcs_askAI());
    el.querySelector('#wcs_ai_input').addEventListener('keydown', (e) => { if (e.key === 'Enter') wcs_askAI(); });
  }

  // 向 AI 助手提问：先把问题回显到聊天区，再请求后端 /api/ai/chat，最后把答案追加进去
  async function wcs_askAI() {
    const input = document.getElementById('wcs_ai_input');
    const chat = document.querySelector('.wcs_ai_chat');
    const q = (input.value || '').trim();
    if (!q) return;
    // 用户输入要转义后再拼接，否则输入 HTML 标签会被当成页面元素执行
    chat.innerHTML += '<div style="color:#d4a574;margin-bottom:6px;">我：' + wcs_esc(q) + '</div>';
    input.value = '';
    // 先放一条"思考中"占位，让用户知道请求已发出
    chat.innerHTML += '<div style="color:rgba(245,240,232,.5);">AI 思考中…</div>';
    const r = await wcs_api('/api/ai/chat', { method: 'POST', body: { question: q } });
    // 用文字内容精确匹配找到刚才那条占位并移除，避免把用户刚发的提问也误删
    const pending = chat.querySelector('div:last-child');
    if (pending && pending.textContent === 'AI 思考中…') pending.remove();
    // 接口失败时用后端 msg 兜底，再兜底一句固定文案，保证一定有内容显示
    const answer = r.code === 0 ? r.data.answer : (r.msg || 'AI 暂时不可用');
    chat.innerHTML += '<div style="margin-bottom:10px;color:rgba(245,240,232,.85);">AI：' + wcs_esc(answer) + '</div>';
    // 滚动到底部，让最新的回答始终可见
    chat.scrollTop = chat.scrollHeight;
  }

  // 个人中心的所有内容都是 JS 渲染的，DOM 就绪后直接进入渲染流程
  document.addEventListener('DOMContentLoaded', wcs_render);
})();
