/**
 * 辽韵 · 辽宁文化互动体验应用 —— 列表页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：tab 分类筛选、搜索过滤、分页、数据驱动渲染
 */
'use strict';

(function () {
  // 列表页状态：分类 id（0 表示全部）、搜索关键词（空串表示不搜索）、当前页码
  let wcs_cat = 0;
  let wcs_kw = '';
  let wcs_page = 1;
  // 每页条数固定 6 条，服务端按 page/size 换算成 LIMIT size OFFSET (page-1)*size
  const wcs_size = 6;

  // 拉分类列表生成顶部 tab，与首页逻辑一致：先保留"全部"，再追加接口数据
  async function wcs_loadTabs() {
    // 接口失败（code 非 0）直接返回，页面保留 HTML 里原有的静态 tab，不影响列表展示
    const r = await wcs_api('/api/category/list');
    if (r.code !== 0) return;
    const wrap = document.querySelector('.wcs_tabs');
    let html = '<button class="wcs_tab wcs_active" data-cat="0">全部</button>';
    r.data.forEach((c) => {
      // 分类名来自数据库，拼进 HTML 前统一转义，防止名称里的尖括号被当成标签
      html += '<button class="wcs_tab" data-cat="' + c.id + '">' + wcs_esc(c.name) + '</button>';
    });
    wrap.innerHTML = html;
    // tab 节点是刚生成的，必须在写入 DOM 后逐个绑定点击事件
    wrap.querySelectorAll('.wcs_tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        // 先清除所有 tab 的选中样式，再给当前按钮加上
        wrap.querySelectorAll('.wcs_tab').forEach((b) => b.classList.remove('wcs_active'));
        btn.classList.add('wcs_active');
        wcs_cat = Number(btn.dataset.cat);
        // 切换分类必须回到第 1 页，否则会停在上一个分类的页码上出现空白
        wcs_page = 1;
        wcs_loadList();
      });
    });
  }

  // 根据当前状态拉数据：有关键词走搜索接口，否则走分类列表接口，然后渲染卡片和分页
  async function wcs_loadList() {
    const listEl = document.querySelector('.wcs_list');
    // 每次请求前先铺 loading 占位，避免旧数据滞留造成"点了没反应"的错觉
    listEl.innerHTML = '<div class="wcs_loading"><span class="wcs_spinner"></span>加载中…</div>';
    let url;
    if (wcs_kw) {
      // 关键词必须 encodeURIComponent，否则中文或特殊字符会破坏 URL 结构
      url = '/api/content/search?kw=' + encodeURIComponent(wcs_kw) + '&page=' + wcs_page + '&size=' + wcs_size;
    } else {
      url = '/api/content/list?page=' + wcs_page + '&size=' + wcs_size + '&category=' + wcs_cat;
    }
    const r = await wcs_api(url);
    if (r.code !== 0) { listEl.innerHTML = '<div class="wcs_empty">加载失败</div>'; return; }
    // total 是满足条件的总条数，用于算总页数；list 只是当前页的数据
    const { list, total } = r.data;
    if (!list.length) { listEl.innerHTML = '<div class="wcs_empty">没有匹配的内容</div>'; wcs_renderPager(0); return; }
    let html = '';
    list.forEach((it) => {
      // 每条是一整块可点击的行卡片，图片懒加载以节省流量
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

  // 渲染分页条：总页数 = 向上取整(total / 每页条数)，total 为 0 时按 1 页显示
  // 首页禁用"上一页"、末页禁用"下一页"，点击后改页码并重新拉数据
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
    // 列表页搜索框只响应回车：输入关键词后回到第 1 页重新请求
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { wcs_kw = input.value.trim(); wcs_page = 1; wcs_loadList(); }
    });
  });
})();
