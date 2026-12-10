/**
 * 辽韵 · 辽宁文化互动体验应用 —— 搜索页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：搜索接口调用、搜索历史（localStorage）、分页
 */
'use strict';

(function () {
  let wcs_page = 1;
  const wcs_size = 8;
  const wcs_HISTORY_KEY = 'wcs_search_history';

  function wcs_getHistory() {
    try { return JSON.parse(localStorage.getItem(wcs_HISTORY_KEY) || '[]'); } catch { return []; }
  }
  function wcs_saveHistory(kw) {
    if (!kw) return;
    let h = wcs_getHistory().filter((x) => x !== kw);
    h.unshift(kw);
    h = h.slice(0, 8);
    localStorage.setItem(wcs_HISTORY_KEY, JSON.stringify(h));
    wcs_renderHistory();
  }
  function wcs_renderHistory() {
    const wrap = document.querySelector('.wcs_history');
    const h = wcs_getHistory();
    if (!h.length) { wrap.innerHTML = ''; return; }
    let html = '<span class="wcs_hint">搜索历史：</span>';
    h.forEach((k) => { html += '<span class="wcs_tag">' + wcs_esc(k) + '</span>'; });
    wrap.innerHTML = html;
    wrap.querySelectorAll('.wcs_tag').forEach((t) => {
      t.addEventListener('click', () => {
        document.querySelector('.wcs_search_input').value = t.textContent;
        wcs_doSearch(t.textContent);
      });
    });
  }

  async function wcs_doSearch(kw) {
    kw = (kw || '').trim();
    if (!kw) { wcs_toast('请输入关键词'); return; }
    wcs_saveHistory(kw);
    wcs_page = 1;
    const r = await wcs_api('/api/content/search?kw=' + encodeURIComponent(kw) + '&page=' + wcs_page + '&size=' + wcs_size);
    if (r.code !== 0) return;
    wcs_renderResult(r.data.list, r.data.total);
  }

  function wcs_renderResult(list, total) {
    const el = document.querySelector('.wcs_list');
    if (!list.length) { el.innerHTML = '<div class="wcs_empty">没有找到相关内容</div>'; wcs_renderPager(0); return; }
    let html = '';
    list.forEach((it) => {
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
    wcs_renderHistory();
    const input = document.querySelector('.wcs_search_input');
    const btn = document.querySelector('.wcs_btn_primary');
    btn.addEventListener('click', () => wcs_doSearch(input.value));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') wcs_doSearch(input.value); });
  });
})();
