/**
 * 辽韵 · 辽宁文化互动体验应用 —— 首页脚本
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 效果：轮播图、tab 选项卡、滚动监听（返回顶部）、Canvas 背景粒子、数据驱动渲染
 */
'use strict';

(function () {
  // 页面状态：wcs_cat 记录当前选中的分类 id，0 代表"全部"
  let wcs_cat = 0; // 当前分类，0=全部
  // wcs_swiperTimer 是轮播自动播放的定时器句柄，wcs_swiperIndex 记录当前显示第几张
  let wcs_swiperTimer = null;
  let wcs_swiperIndex = 0;

  /* ---------- 渲染分类 tab ---------- */
  // 请求分类列表后动态生成 tab 按钮：先写死"全部"，再把接口返回的分类依次追加
  // 这样即使接口失败或返回空数组，页面顶部也始终有一个可点的默认选项
  async function wcs_loadTabs() {
    const r = await wcs_api('/api/category/list');
    if (r.code !== 0) return;
    const wrap = document.querySelector('.wcs_tabs');
    let html = '<button class="wcs_tab wcs_active" data-cat="0">全部</button>';
    r.data.forEach((c) => {
      // 分类名来自数据库，拼 HTML 前必须转义；data-cat 存放分类 id 供点击时读取
      html += '<button class="wcs_tab" data-cat="' + c.id + '">' + wcs_esc(c.name) + '</button>';
    });
    wrap.innerHTML = html;
    // tab 是动态生成的，只能在插入 DOM 之后逐个绑定点击事件
    wrap.querySelectorAll('.wcs_tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        // 切换分类：先清掉所有 tab 的选中态，再把点击项设为选中
        wrap.querySelectorAll('.wcs_tab').forEach((b) => b.classList.remove('wcs_active'));
        btn.classList.add('wcs_active');
        // dataset 取到的是字符串，转成数字再参与接口参数拼接
        wcs_cat = Number(btn.dataset.cat);
        wcs_loadList();
      });
    });
  }

  /* ---------- 渲染推荐列表 ---------- */
  // 按当前分类拉第一页 8 条内容渲染成宫格卡片；每次切换分类都会重新调用
  // 三个分支分别对应：请求失败、数据为空、正常渲染，保证任何情况页面都有反馈
  async function wcs_loadList() {
    const grid = document.querySelector('.wcs_grid');
    const loading = document.querySelector('.wcs_loading');
    // 先把 loading 占位显示出来，请求结束再隐藏，避免等待期间出现大片空白
    loading.style.display = 'block';
    const r = await wcs_api('/api/content/list?page=1&size=8&category=' + wcs_cat);
    loading.style.display = 'none';
    if (r.code !== 0) { grid.innerHTML = '<div class="wcs_empty">加载失败</div>'; return; }
    if (!r.data.list.length) { grid.innerHTML = '<div class="wcs_empty">暂无内容</div>'; return; }
    let html = '';
    r.data.list.forEach((it) => {
      // 卡片整体是超链接，点击跳到详情页并把内容 id 通过 URL 传过去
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
  // 取最新 3 条内容做首屏轮播：一次性渲染所有 slide 与对应圆点，
  // 之后只改 transform 位移切换，不重建 DOM，动画更平滑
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
      // 圆点与 slide 一一对应，data-i 记录下标，第一个圆点默认高亮
      dhtml += '<span class="wcs_dot' + (i === 0 ? ' wcs_active' : '') + '" data-i="' + i + '"></span>';
    });
    track.innerHTML = html;
    dots.innerHTML = dhtml;
    // 点圆点可手动切换，goSlide 内部会做越界修正
    dots.querySelectorAll('.wcs_dot').forEach((d) => {
      d.addEventListener('click', () => wcs_goSlide(Number(d.dataset.i)));
    });
    // 每 3.5 秒自动播放下一张，索引 +1 超出末尾时由 goSlide 取模回到第一张
    wcs_swiperTimer = setInterval(() => wcs_goSlide(wcs_swiperIndex + 1), 3500);
  }

  // 切换到第 i 张轮播：i 可能为负数或超过总数，用两次取模把它归一到 [0, length) 区间
  function wcs_goSlide(i) {
    const slides = document.querySelectorAll('.wcs_swiper_slide');
    if (!slides.length) return;
    wcs_swiperIndex = ((i % slides.length) + slides.length) % slides.length;
    // 每张宽度 100%，位移 index * 100% 即可，配合 CSS transition 形成滑动效果
    document.querySelector('.wcs_swiper_track').style.transform = 'translateX(-' + (wcs_swiperIndex * 100) + '%)';
    document.querySelectorAll('.wcs_dot').forEach((d, k) => {
      d.classList.toggle('wcs_active', k === wcs_swiperIndex);
    });
  }

  /* ---------- Canvas 背景粒子 ---------- */
  // 用原生 Canvas 画缓慢漂浮的暖色粒子做背景装饰，不依赖任何第三方动画库
  // 粒子数量固定 40 个，位置/速度/透明度随机，视觉上像"空气中的微光"
  function wcs_initCanvas() {
    const canvas = document.querySelector('.wcs_canvas_bg');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const wcs_particles = [];
    const wcs_count = 40;
    // 画布像素尺寸必须跟随窗口实际大小，否则会被拉伸变形
    function wcs_resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    wcs_resize();
    // 监听窗口缩放，保证全屏背景始终铺满可视区域
    window.addEventListener('resize', wcs_resize);
    for (let i = 0; i < wcs_count; i++) {
      // 随机半径 0.6~2.4、速度 ±0.15、透明度 0.1~0.6，让粒子有大小和明暗层次
      wcs_particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        a: Math.random() * 0.5 + 0.1,
      });
    }
    // 每帧清空画布后重画所有粒子，用 requestAnimationFrame 与屏幕刷新率同步
    function wcs_draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      wcs_particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        // 碰到左右/上下边界就把对应方向的速度取反，形成来回弹的效果
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        // 用金色 #d4a574 的 rgba 写法，末尾的 p.a 控制每个粒子的透明度
        ctx.fillStyle = 'rgba(212,165,116,' + p.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(wcs_draw);
    }
    wcs_draw();
  }

  /* ---------- 滚动监听：返回顶部按钮 ---------- */
  // 按钮用 JS 动态创建，只在首页出现，不污染其他页面的 HTML
  function wcs_initScroll() {
    const btn = document.createElement('button');
    btn.className = 'wcs_btn wcs_btn_ghost wcs_btn_sm';
    // 固定在右下角、底部导航上方，默认隐藏
    btn.style.cssText = 'position:fixed;right:16px;bottom:84px;z-index:90;display:none;';
    btn.innerHTML = '↑ 顶部';
    // behavior:smooth 让滚动带缓动而不是瞬间跳到顶部
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
    // passive:true 告诉浏览器该监听不会 preventDefault，滚动时不必等待回调，性能更好
    window.addEventListener('scroll', () => {
      // 向下滚动超过 400px 才显示，避免刚进页面就挡住内容
      btn.style.display = window.scrollY > 400 ? 'inline-flex' : 'none';
    }, { passive: true });
  }

  // 首页初始化顺序：先铺背景和工具按钮，再依次请求分类、轮播、内容列表
  document.addEventListener('DOMContentLoaded', () => {
    wcs_initCanvas();
    wcs_initScroll();
    wcs_loadTabs();
    wcs_loadSwiper();
    wcs_loadList();
  });
})();
