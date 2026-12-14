/**
 * 辽韵 · 辽宁文化互动体验应用 —— 搜索页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：搜索接口调用、搜索历史（localStorage）、分页
 */
'use strict';

(function () {
  // 分页状态：wcs_page 当前页码，每页固定 8 条
  let wcs_page = 1;
  const wcs_size = 8;
  // 搜索历史存放在 localStorage 的这个键下，内容是关键词字符串数组
  const wcs_HISTORY_KEY = 'wcs_search_history';

  // 读搜索历史；JSON 解析失败（数据被改坏）时返回空数组，避免整页脚本中断
  function wcs_getHistory() {
    try { return JSON.parse(localStorage.getItem(wcs_HISTORY_KEY) || '[]'); } catch { return []; }
  }
  // 记录一条搜索历史：空关键词不记；先 filter 掉重复项再 unshift 到最前，
  // 最后只保留最近 8 条，实现"去重 + 最新在前 + 长度上限"三个效果
  function wcs_saveHistory(kw) {
    if (!kw) return;
    let h = wcs_getHistory().filter((x) => x !== kw);
    h.unshift(kw);
    h = h.slice(0, 8);
    localStorage.setItem(wcs_HISTORY_KEY, JSON.stringify(h));
    wcs_renderHistory();
  }
  // 渲染搜索历史标签：没有历史就清空容器；标签是动态生成的，需在插入 DOM 后绑点击
  function wcs_renderHistory() {
    const wrap = document.querySelector('.wcs_history');
    const h = wcs_getHistory();
    if (!h.length) { wrap.innerHTML = ''; return; }
    let html = '<span class="wcs_hint">搜索历史：</span>';
    // 历史关键词来自用户输入，拼 HTML 前必须转义
    h.forEach((k) => { html += '<span class="wcs_tag">' + wcs_esc(k) + '</span>'; });
    wrap.innerHTML = html;
    wrap.querySelectorAll('.wcs_tag').forEach((t) => {
      t.addEventListener('click', () => {
        // 点击历史标签：把词回填到输入框并立即发起搜索，省去手动输入
        document.querySelector('.wcs_search_input').value = t.textContent;
        wcs_doSearch(t.textContent);
      });
    });
  }

  // 执行搜索：校验关键词 → 写入历史 → 回到第 1 页 → 请求搜索接口 → 渲染结果
  async function wcs_doSearch(kw) {
    kw = (kw || '').trim();
    if (!kw) { wcs_toast('请输入关键词'); return; }
    wcs_saveHistory(kw);
    wcs_page = 1;
    // 关键词含中文，必须 encodeURIComponent 后再拼进 URL
    const r = await wcs_api('/api/content/search?kw=' + encodeURIComponent(kw) + '&page=' + wcs_page + '&size=' + wcs_size);
    if (r.code !== 0) return;
    wcs_renderResult(r.data.list, r.data.total);
  }

  // 渲染搜索结果列表：list 为当前页数据，total 用于计算总页数
  function wcs_renderResult(list, total) {
    // 结果统一渲染到 .wcs_list 容器里，和列表页复用同一套样式
    const el = document.querySelector('.wcs_list');
    if (!list.length) { el.innerHTML = '<div class="wcs_empty">没有找到相关内容</div>'; wcs_renderPager(0); return; }
    let html = '';
    list.forEach((it) => {
      // 每条结果显示为可点击的行卡片，点击带上 id 跳详情页；图片懒加载减少首屏请求量
      html += '<a class="wcs_card wcs_row" href="detail.html?id=' + it.id + '">' +
        '<img class="wcs_row_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '" loading="lazy">' +
        '<div class="wcs_row_body">' +
        '<div class="wcs_row_title">' + wcs_esc(it.title) + '</div>' +
        '<div class="wcs_row_text">' + wcs_esc(it.intro) + '</div>' +
        '</div></a>';
    });
    el.innerHTML = html;
    wcs_renderPager(total);
  }

  // 渲染分页条：总页数 = 向上取整(total / 每页条数)；只有 1 页时整条隐藏，
  // 翻页时复用输入框里的关键词重新搜索，因此翻页不会丢失搜索词
  function wcs_renderPager(total) {
    const wrap = document.querySelector('.wcs_pagination');
    const totalPage = Math.ceil(total / wcs_size) || 1;
    if (totalPage <= 1) { wrap.innerHTML = ''; return; }
    wrap.innerHTML =
      '<button class="wcs_page_btn" data-p="prev"' + (wcs_page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<span class="wcs_page_info">' + wcs_page + ' / ' + totalPage + '</span>' +
      '<button class="wcs_page_btn" data-p="next"' + (wcs_page >= totalPage ? ' disabled' : '') + '>下一页</button>';
    wrap.querySelector('[data-p="prev"]').addEventListener('click', () => {
      if (wcs_page > 1) { wcs_page--; wcs_doSearch(document.querySelector('.wcs_search_input').value); }
    });
    wrap.querySelector('[data-p="next"]').addEventListener('click', () => {
      if (wcs_page < totalPage) { wcs_page++; wcs_doSearch(document.querySelector('.wcs_search_input').value); }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    // 进页面先把历史标签渲染出来，再绑定搜索按钮与回车事件
    wcs_renderHistory();
    const input = document.querySelector('.wcs_search_input');
    const btn = document.querySelector('.wcs_btn_primary');
    // 点"搜索"按钮和按回车走同一个处理函数，两种操作方式结果一致
    btn.addEventListener('click', () => wcs_doSearch(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') wcs_doSearch(input.value); });
  });
})();
