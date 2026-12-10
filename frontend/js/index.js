/**
 * 辽韵 · 辽宁文化互动体验应用 —— 首页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：轮播图、tab 选项卡、滚动监听（返回顶部）、Canvas 背景粒子、数据驱动渲染
 */
'use strict';

(function () {
  let wcs_cat = 0; // 当前分类，0=全部
  let wcs_swiperTimer = null;
  let wcs_swiperIndex = 0;

  /* ---------- 渲染分类 tab ---------- */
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
        wcs_loadList();
      });
    });
  }

  /* ---------- 渲染推荐列表 ---------- */
  async function wcs_loadList() {
    const grid = document.querySelector('.wcs_grid');
    const loading = document.querySelector('.wcs_loading');
    loading.style.display = 'block';
    const r = await wcs_api('/api/content/list?page=1&size=8&category=' + wcs_cat);
    loading.style.display = 'none';
    if (r.code !== 0) { grid.innerHTML = '<div class="wcs_empty">加载失败</div>'; return; }
    if (!r.data.list.length) { grid.innerHTML = '<div class="wcs_empty">暂无内容</div>'; return; }
    let html = '';
    r.data.list.forEach((it) => {
      html += '<a class="wcs_grid_item" href="detail.html?id=' + it.id + '">' +
        '<img class="wcs_grid_item_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '" loading="lazy">' +
        '<div class="wcs_grid_item_body">' +
        '<div class="wcs_grid_item_title">' + wcs_esc(it.title) + '</div>' +
        '<div class="wcs_grid_item_text">' + wcs_esc(it.intro) + '</div>' +
        '</div></a>';
    });
    grid.innerHTML = html;
  }

  /* ---------- 轮播图 ---------- */
  async function wcs_loadSwiper() {
    const r = await wcs_api('/api/content/list?page=1&size=3&category=0');
    if (r.code !== 0) return;
    const track = document.querySelector('.wcs_swiper_track');
    const dots = document.querySelector('.wcs_swiper_dots');
    let html = '';
    let dhtml = '';
    r.data.list.forEach((it, i) => {
      html += '<div class="wcs_swiper_slide">' +
        '<img class="wcs_swiper_img" src="' + wcs_esc(it.image) + '" alt="' + wcs_esc(it.title) + '">' +
        '<div class="wcs_swiper_mask"></div>' +
        '<div class="wcs_swiper_caption">' +
        '<div class="wcs_swiper_title">' + wcs_esc(it.title) + '</div>' +
        '<div class="wcs_swiper_sub">' + wcs_esc(it.intro) + '</div>' +
        '</div></div>';
      dhtml += '<span class="wcs_dot' + (i === 0 ? ' wcs_active' : '') + '" data-i="' + i + '"></span>';
    });
    track.innerHTML = html;
    dots.innerHTML = dhtml;
    dots.querySelectorAll('.wcs_dot').forEach((d) => {
      d.addEventListener('click', () => wcs_goSlide(Number(d.dataset.i)));
    });
    wcs_swiperTimer = setInterval(() => wcs_goSlide(wcs_swiperIndex + 1), 3500);
  }

  function wcs_goSlide(i) {
    const slides = document.querySelectorAll('.wcs_swiper_slide');
    if (!slides.length) return;
    wcs_swiperIndex = ((i % slides.length) + slides.length) % slides.length;
    document.querySelector('.wcs_swiper_track').style.transform = 'translateX(-' + (wcs_swiperIndex * 100) + '%)';
    document.querySelectorAll('.wcs_dot').forEach((d, k) => {
      d.classList.toggle('wcs_active', k === wcs_swiperIndex);
    });
  }

  /* ---------- Canvas 背景粒子 ---------- */
  function wcs_initCanvas() {
    const canvas = document.querySelector('.wcs_canvas_bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const wcs_particles = [];
    const wcs_count = 40;
    function wcs_resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    wcs_resize();
    window.addEventListener('resize', wcs_resize);
    for (let i = 0; i < wcs_count; i++) {
      wcs_particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        a: Math.random() * 0.5 + 0.1,
      });
    }
    function wcs_draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      wcs_particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(212,165,116,' + p.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(wcs_draw);
    }
    wcs_draw();
  }

  /* ---------- 滚动监听：返回顶部按钮 ---------- */
  function wcs_initScroll() {
    const btn = document.createElement('button');
    btn.className = 'wcs_btn wcs_btn_ghost wcs_btn_sm';
    btn.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:90;display:none;';
    btn.innerHTML = '↑ 顶部';
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
    window.addEventListener('scroll', () => {
      btn.style.display = window.scrollY > 400 ? 'inline-flex' : 'none';
    }, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    wcs_initCanvas();
    wcs_initScroll();
    wcs_loadTabs();
    wcs_loadSwiper();
    wcs_loadList();
  });
})();
