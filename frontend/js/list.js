/**
 * 辽韵 · 辽宁文化互动体验应用 —— 列表页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：tab 分类筛选、搜索过滤、分页、数据驱动渲染
 */
'use strict';

(function () {
  let wcs_cat = 0;
  let wcs_kw = '';
  let wcs_page = 1;
  const wcs_size = 6;

  async function wcs_loadTabs() {
    const r = await wcs_api('/api/category/list');
    if (r.code !== 0) return;
    const wrap = document.querySelector('.wcs_tabs');
    let html = '<button class="wcs_tab wcs_active" data-cat="0">全部</button>';
    r.data.forEach((c) => {
      html += '<button class="wcs_tab" data-cat="' + c.id + '">' + wcs_esc(c.name) + '</button>';
    });
    wrap.innerHTML = html;
    wrap.querySelectorAll('.wcs_tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        wrap.querySelectorAll('.wcs_tab').forEach((b) => b.classList.remove('wcs_active'));
        btn.classList.add('wcs_active');
        wcs_cat = Number(btn.dataset.cat);
        wcs_page = 1;
        wcs_loadList();
      });
    });
  }

  async function wcs_loadList() {
    const listEl = document.querySelector('.wcs_list');
    listEl.innerHTML = '<div class="wcs_loading"><span class="wcs_spinner"></span>加载中…</div>';
    let url;
    if (wcs_kw) {
      url = '/api/content/search?kw=' + encodeURIComponent(wcs_kw) + '&page=' + wcs_page + '&size=' + wcs_size;
    } else {
      url = '/api/content/list?page=' + wcs_page + '&size=' + wcs_size + '&category=' + wcs_cat;
    }
    const r = await wcs_api(url);
    if (r.code !== 0) { listEl.innerHTML = '<div class="wcs_empty">加载失败</div>'; return; }
    const { list, total } = r.data;
    if (!list.length) { listEl.innerHTML = '<div class="wcs_empty">没有匹配的内容</div>'; wcs_renderPager(0); return; }
    let html = '';
    list.forEach((it) => {
      html += '<a class="wcs_card wcs_row" href="detail.html?id=' + it.id + '">' +
        '<img class="wcs_row_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '" loading="lazy">' +
        '<div class="wcs_row_body">' +
        '<div class="wcs_row_title">' + wcs_esc(it.title) + '</div>' +
        '<div class="wcs_row_text">' + wcs_esc(it.intro) + '</div>' +
        '<div class="wcs_row_meta">' + wcs_icon('location', 'wcs_icon') + ' 辽宁</div>' +
        '</div></a>';
    });
    listEl.innerHTML = html;
    wcs_renderPager(total);
  }

  function wcs_renderPager(total) {
    const wrap = document.querySelector('.wcs_pagination');
    const totalPage = Math.ceil(total / wcs_size) || 1;
    wrap.innerHTML =
      '<button class="wcs_page_btn" data-p="prev"' + (wcs_page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      '<span class="wcs_page_info">' + wcs_page + ' / ' + totalPage + '</span>' +
      '<button class="wcs_page_btn" data-p="next"' + (wcs_page >= totalPage ? ' disabled' : '') + '>下一页</button>';
    wrap.querySelector('[data-p="prev"]').addEventListener('click', () => { if (wcs_page > 1) { wcs_page--; wcs_loadList(); } });
    wrap.querySelector('[data-p="next"]').addEventListener('click', () => { if (wcs_page < totalPage) { wcs_page++; wcs_loadList(); } });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wcs_loadTabs();
    wcs_loadList();
    const input = document.querySelector('.wcs_search_input');
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { wcs_kw = input.value.trim(); wcs_page = 1; wcs_loadList(); }
    });
  });
})();
