/**
 * 辽韵 · 辽宁文化互动体验应用 —— 详情页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：URL 传参取 id 加载数据、相关推荐、收藏（localStorage 本地存储）
 */
'use strict';

(function () {
  let wcs_current = null;

  function wcs_getFavs() {
    try { return JSON.parse(localStorage.getItem('wcs_favs') || '[]'); } catch { return []; }
  }
  function wcs_isFav(id) { return wcs_getFavs().includes(id); }
  function wcs_toggleFav() {
    /* 未登录禁止收藏：收藏需要归属于用户账号（detail.js 独立入口，premium.html 另有 wcs_fav_toggle 也已加守卫） */
    if (!wcs_needLogin('请先登录后收藏')) return;
    if (!wcs_current) return;
    const id = wcs_current.id;
    const favs = wcs_getFavs();
    const idx = favs.indexOf(id);
    if (idx >= 0) { favs.splice(idx, 1); wcs_toast('已取消收藏'); }
    else { favs.push(id); wcs_toast('已加入收藏'); }
    localStorage.setItem('wcs_favs', JSON.stringify(favs));
    wcs_refreshFavIcon();
  }
  function wcs_refreshFavIcon() {
    const icon = document.querySelector('.wcs_fav_icon');
    if (icon && wcs_current) {
      icon.style.color = wcs_isFav(wcs_current.id) ? '#e05a5a' : '';
    }
  }
  window.wcs_toggleFav = wcs_toggleFav;

  async function wcs_loadDetail() {
    const id = wcs_query('id');
    if (!id) { document.querySelector('.wcs_detail').innerHTML = '<div class="wcs_empty">缺少内容 id</div>'; return; }
    const r = await wcs_api('/api/content/detail?id=' + id);
    if (r.code !== 0) { document.querySelector('.wcs_detail').innerHTML = '<div class="wcs_empty">内容不存在</div>'; return; }
    wcs_current = r.data;
    const it = r.data;
    const html =
      '<img class="wcs_detail_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '">' +
      '<div class="wcs_detail_body">' +
      '<h1 class="wcs_detail_title">' + wcs_esc(it.title) + '</h1>' +
      '<div class="wcs_detail_meta">' + wcs_icon('clock', 'wcs_icon') + ' ' + wcs_esc(it.create_time || '') + '</div>' +
      '<div class="wcs_detail_text">' + wcs_esc(it.detail || it.intro) + '</div>' +
      '<div class="wcs_section_title">相关推荐</div>' +
      '<div class="wcs_grid wcs_related"></div>' +
      '</div>';
    document.querySelector('.wcs_detail').innerHTML = html;
    wcs_refreshFavIcon();
    wcs_loadRelated(it.category_id, it.id);
  }

  async function wcs_loadRelated(cat, curId) {
    const r = await wcs_api('/api/content/list?page=1&size=4&category=' + cat);
    if (r.code !== 0) return;
    const list = r.data.list.filter((x) => x.id !== curId).slice(0, 2);
    if (!list.length) return;
    let html = '';
    list.forEach((it) => {
      html += '<a class="wcs_grid_item" href="detail.html?id=' + it.id + '">' +
        '<img class="wcs_grid_item_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '">' +
        '<div class="wcs_grid_item_body"><div class="wcs_grid_item_title">' + wcs_esc(it.title) + '</div></div></a>';
    });
    document.querySelector('.wcs_related').innerHTML = html;
  }

  document.addEventListener('DOMContentLoaded', wcs_loadDetail);
})();
