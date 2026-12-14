/**
 * 辽韵 · 辽宁文化互动体验应用 —— 详情页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：URL 传参取 id 加载数据、相关推荐、收藏（localStorage 本地存储）
 */
'use strict';

(function () {
  // 当前详情数据，收藏切换时要拿它的 id，所以单独存在闭包里
  let wcs_current = null;

  // 收藏列表存在 localStorage（键名 wcs_favs，内容是内容 id 的数组）
  // 解析失败（数据被手工改坏）时返回空数组，保证页面不会因一行坏数据整体报错
  function wcs_getFavs() {
    try { return JSON.parse(localStorage.getItem('wcs_favs') || '[]'); } catch { return []; }
  }
  // 判断某个内容 id 是否已在收藏列表里，用于决定爱心是否高亮
  function wcs_isFav(id) { return wcs_getFavs().includes(id); }
  // 收藏/取消收藏：已收藏则从数组里删掉，未收藏则 push 进去，最后回写 localStorage
  // 写入本地前先过 wcs_needLogin 守卫，保证收藏数据一定归属于已登录用户
  function wcs_toggleFav() {
    /* 未登录禁止收藏：收藏需要归属于用户账号（detail.js 独立入口，premium.html 另有 wcs_fav_toggle 也已加守卫） */
    if (!wcs_needLogin('请先登录后收藏')) return;
    if (!wcs_current) return;
    const id = wcs_current.id;
    const favs = wcs_getFavs();
    // indexOf 返回 -1 说明当前不在收藏里，其余情况就是它的下标
    const idx = favs.indexOf(id);
    if (idx >= 0) { favs.splice(idx, 1); wcs_toast('已取消收藏'); }
    else { favs.push(id); wcs_toast('已加入收藏'); }
    localStorage.setItem('wcs_favs', JSON.stringify(favs));
    wcs_refreshFavIcon();
  }
  // 根据收藏状态刷新爱心图标颜色：已收藏显示红色，未收藏恢复默认样式
  function wcs_refreshFavIcon() {
    const icon = document.querySelector('.wcs_fav_icon');
    if (icon && wcs_current) {
      icon.style.color = wcs_isFav(wcs_current.id) ? '#e05a5a' : '';
    }
  }
  // 挂到 window 上，HTML 里的内联 onclick 才能取到这个函数
  window.wcs_toggleFav = wcs_toggleFav;

  // 从地址栏取 id 请求详情接口，成功后拼出整页内容并加载相关推荐
  async function wcs_loadDetail() {
    const id = wcs_query('id');
    if (!id) { document.querySelector('.wcs_detail').innerHTML = '<div class="wcs_empty">缺少内容 id</div>'; return; }
    const r = await wcs_api('/api/content/detail?id=' + id);
    if (r.code !== 0) { document.querySelector('.wcs_detail').innerHTML = '<div class="wcs_empty">内容不存在</div>'; return; }
    // 缓存当前数据，收藏按钮后续要用到它的 id
    wcs_current = r.data;
    const it = r.data;
    const html =
      '<img class="wcs_detail_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '">' +
      '<div class="wcs_detail_body">' +
      '<h1 class="wcs_detail_title">' + wcs_esc(it.title) + '</h1>' +
      '<div class="wcs_detail_meta">' + wcs_icon('clock', 'wcs_icon') + ' ' + wcs_esc(it.create_time || '') + '</div>' +
      // 正文优先用 detail 字段，没有正文时退回简介 intro，避免详情页大片留白
      '<div class="wcs_detail_text">' + wcs_esc(it.detail || it.intro) + '</div>' +
      '<div class="wcs_section_title">相关推荐</div>' +
      '<div class="wcs_grid wcs_related"></div>' +
      '</div>';
    document.querySelector('.wcs_detail').innerHTML = html;
    wcs_refreshFavIcon();
    wcs_loadRelated(it.category_id, it.id);
  }

  // 加载相关推荐：取同分类内容，过滤掉当前这条后再截取 2 条
  // 必须先多取几条（size=4）再过滤，否则剔除自己后可能不够 2 条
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

  // 详情页是独立入口，DOM 就绪后直接按 URL 里的 id 加载数据
  document.addEventListener('DOMContentLoaded', wcs_loadDetail);
})();
