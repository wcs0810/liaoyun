/**
 * 仪表盘：统计卡 + 分类分布环形图 + 近 7 天趋势折线图
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 说明：按项目规则禁用第三方图表库，全部使用原生 Canvas 2D 绘制（含图例与悬停提示）
 * 数据来源：GET /api/admin/stat/overview
 */
'use strict';

// 图表配色表（金色系为主）：多个数据项按顺序取色，超出长度后用取模循环复用
const wcs_index_colors = ['#d4a574', '#7fb3d5', '#e07a7a', '#8fbf8f', '#c9a0dc', '#e6b85c', '#6fbfbf', '#b0a8d8'];

/* 建立高分屏 Canvas 画布 */
// 思路：画布的像素宽高乘以 devicePixelRatio，再用 ctx.scale 把绘制坐标缩回 CSS 像素，
// 这样在 Retina/高分屏上线条和文字不会发虚
// 入参 host 是承载图表的容器；返回 { canvas, ctx, host, w, h } 供绘图函数使用
function wcs_index_canvas(host) {
  // 每次重绘先清空容器，否则窗口缩放时会不断叠加新 canvas
  host.innerHTML = '';
  host.style.position = 'relative';
  const canvas = document.createElement('canvas');
  const rect = host.getBoundingClientRect();
  // 容器可能还没布局完成导致宽度为 0，这里给最小宽高兜底，保证图表起码能画出来
  const w = Math.max(240, Math.floor(rect.width));
  const h = Math.max(200, Math.floor(rect.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  // CSS 尺寸仍是 100%，与像素尺寸分离，实现高清渲染
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  // 之后所有绘制都按 CSS 像素坐标写，缩放由这里统一处理
  ctx.scale(dpr, dpr);
  return { canvas, ctx, host, w, h };
}

/* ---------- 分类分布：环形图 + 图例 ---------- */
// 环形图实现：每个分类占的圆心角 = 该分类数量 / 总数 * 2π
// 从 12 点方向（-90°）开始顺时针累积绘制，相邻扇区之间用深色描边分隔
function wcs_index_donut(host, data) {
  const c = wcs_index_canvas(host);
  const ctx = c.ctx;
  // 所有分类数量求和作为分母，total 为 0 时后面单独走"暂无数据"分支
  const total = data.reduce(function (s, x) { return s + Number(x.value); }, 0);
  // 圆心偏左、半径取可用高度的一部分，右侧留出空间放图例
  const cx = Math.min(c.w * 0.32, 170);
  const cy = c.h / 2;
  const rOut = Math.min(c.h * 0.34, 92);
  // 内半径是外半径的 0.58 倍，形成"环"而不是实心饼图
  const rIn = rOut * 0.58;

  if (!total) {
    // 没有数据时居中显示提示文字，直接返回避免除零
    ctx.fillStyle = 'rgba(245,240,232,.45)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('暂无数据', c.w / 2, c.h / 2);
    return;
  }

  // start 是当前扇区的起始弧度，-π/2 对应 12 点钟方向，保证第一块从正上方开始
  let start = -Math.PI / 2;
  data.forEach(function (item, i) {
    // 该分类占比换算成弧度：数量 / 总数 * 2π
    const angle = (Number(item.value) / total) * Math.PI * 2;
    ctx.beginPath();
    // 先画外弧（顺时针），再用第 5 个参数 true 反向画内弧，两块弧合起来就是一个环形扇区
    ctx.arc(cx, cy, rOut, start, start + angle);
    ctx.arc(cx, cy, rIn, start + angle, start, true);
    ctx.closePath();
    // 颜色按索引取模复用，超出配色表长度就从头再来
    ctx.fillStyle = wcs_index_colors[i % wcs_index_colors.length];
    ctx.fill();
    // 用背景色描边，让相邻扇区之间有清晰的分隔线
    ctx.strokeStyle = '#101c2d';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 下一块从当前扇区的结束角度开始
    start += angle;
  });

  /* 圆心总数 */
  ctx.fillStyle = '#f5f0e8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(total), cx, cy + 2);
  ctx.fillStyle = 'rgba(245,240,232,.5)';
  ctx.font = '11px sans-serif';
  ctx.fillText('内容总量', cx, cy + 20);

  /* 右侧图例 */
  // 图例起点放在圆环右侧，行高按可用高度平均分配并设 24px 上限，条目太多时不至于挤出画布
  const lx = cx + rOut + 28;
  const lineH = Math.min(24, (c.h - 20) / data.length);
  let ly = cy - (lineH * data.length) / 2 + 8;
  ctx.textAlign = 'left';
  data.forEach(function (item, i) {
    // 色块 + "分类名　数量 条"，色块宽高 10px，与圆环同色便于对照
    ctx.fillStyle = wcs_index_colors[i % wcs_index_colors.length];
    ctx.fillRect(lx, ly - 8, 10, 10);
    ctx.fillStyle = 'rgba(245,240,232,.8)';
    ctx.font = '12px sans-serif';
    ctx.fillText(item.name + '　' + item.value + ' 条', lx + 16, ly);
    ly += lineH;
  });
}

/* ---------- 近 7 天趋势：折线 + 面积 + 坐标轴 ---------- */
// trend 是 [{date:'2026-12-01', count:3}, ...] 形式的后端统计数据
// 先算出绘图区（扣掉四个方向的留白），再把数值线性映射成画布坐标
function wcs_index_line(host, trend) {
  const c = wcs_index_canvas(host);
  const ctx = c.ctx;
  // padL 留给 Y 轴刻度文字，padB 留给 X 轴日期，padT/padR 只是视觉留白
  const padL = 40;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const iw = c.w - padL - padR;
  const ih = c.h - padT - padB;
  const values = trend.map(function (t) { return Number(t.count); });
  // 取最大值作为纵轴上限，至少为 1 避免全是 0 时除零
  const maxV = Math.max(1, Math.max.apply(null, values));
  // 只有一个点时没有间隔（stepX = 整个宽度），否则按点数均分
  const stepX = trend.length > 1 ? iw / (trend.length - 1) : iw;

  /* 水平网格与 Y 轴刻度 */
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    // 把绘图区纵向 4 等分，画出 5 条水平网格线
    const y = padT + (ih / 4) * i;
    // 刻度值从上到下由 maxV 线性递减到 0
    const val = Math.round(maxV - (maxV / 4) * i);
    ctx.strokeStyle = 'rgba(255,255,255,.07)';
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + iw, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245,240,232,.5)';
    ctx.fillText(String(val), padL - 8, y + 4);
  }

  /* 坐标轴 */
  ctx.strokeStyle = 'rgba(245,240,232,.25)';
  ctx.beginPath();
  ctx.moveTo(padL, padT);
  ctx.lineTo(padL, padT + ih);
  ctx.lineTo(padL + iw, padT + ih);
  ctx.stroke();

  /* 面积填充 */
  // 先算出每个数据点的像素坐标：x 按序号均分，y 用"底部 - 数值占最大值的比例 * 高度"换算
  const pts = values.map(function (v, i) {
    return { x: padL + stepX * i, y: padT + ih - (v / maxV) * ih };
  });
  // 垂直渐变从金色半透明过渡到全透明，让面积区看起来像一层薄雾
  const grad = ctx.createLinearGradient(0, padT, 0, padT + ih);
  grad.addColorStop(0, 'rgba(212,165,116,.28)');
  grad.addColorStop(1, 'rgba(212,165,116,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, padT + ih);
  pts.forEach(function (p) { ctx.lineTo(p.x, p.y); });
  ctx.lineTo(pts[pts.length - 1].x, padT + ih);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  /* 折线 */
  ctx.beginPath();
  pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.strokeStyle = '#d4a574';
  ctx.lineWidth = 2;
  ctx.stroke();

  /* 数据点与 X 轴标签 */
  ctx.textAlign = 'center';
  pts.forEach(function (p, i) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a574';
    ctx.fill();
    ctx.fillStyle = 'rgba(245,240,232,.6)';
    ctx.font = '11px sans-serif';
    ctx.fillText(trend[i].date.slice(5), p.x, padT + ih + 18);
  });

  /* 悬停提示：最近数据点高亮 */
  // 提示框只创建一次，复用同一个 DOM，避免每次移动鼠标都新建元素
  let tip = host.querySelector('.wcs_chart_tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'wcs_chart_tip';
    tip.style.cssText = 'position:absolute;display:none;padding:4px 8px;border-radius:8px;font-size:12px;' +
      'background:rgba(16,28,45,.95);border:1px solid rgba(212,165,116,.4);color:#f5f0e8;pointer-events:none;white-space:nowrap;';
    host.appendChild(tip);
  }
  c.canvas.addEventListener('mousemove', function (e) {
    // 鼠标坐标要减去画布左上角的位置，才是画布坐标系内的 x
    const rect = c.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    // 遍历所有数据点，找出横向距离最近的一个（near 记录下标）
    let near = 0;
    pts.forEach(function (p, i) { if (Math.abs(p.x - mx) < Math.abs(pts[near].x - mx)) near = i; });
    tip.textContent = trend[near].date + '　新增 ' + trend[near].count + ' 条';
    tip.style.display = 'block';
    // 左边距夹在 [0, 画布宽-130] 之间、上边距不小于 0，保证提示框不会超出图表区域
    tip.style.left = Math.max(0, Math.min(c.w - 130, pts[near].x - 60)) + 'px';
    tip.style.top = Math.max(0, pts[near].y - 34) + 'px';
  });
  // 鼠标移出画布时隐藏提示框
  c.canvas.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
}

/* ---------- 统计卡 ---------- */
// 渲染顶部四张统计卡：内容总数 / 分类总数 / 注册用户 / 近 7 天新增
// 近 7 天新增不是后端单独给的字段，而是把趋势数组里的每天新增量累加得到
function wcs_index_cards(d) {
  const total7 = d.trend.reduce(function (s, t) { return s + t.count; }, 0);
  document.querySelector('.wcs_stat_cards').innerHTML =
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.contentCount + '</div><div class="wcs_stat_label">内容总数</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.categoryCount + '</div><div class="wcs_stat_label">分类总数</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.userCount + '</div><div class="wcs_stat_label">注册用户</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + total7 + '</div><div class="wcs_stat_label">近 7 天新增</div></div>';
}

// 缓存最近一次的统计数据：窗口尺寸变化时要靠它整体重绘，不必重新请求接口
let wcs_index_data = null;

// 统一渲染入口：先把数据存起来，再依次渲染统计卡、环形图、折线图
function wcs_index_render(d) {
  wcs_index_data = d;
  wcs_index_cards(d);
  // 后端字段缺失时用空数组兜底，绘图函数内部会显示"暂无数据"
  wcs_index_donut(document.querySelector('.wcs_chart_cat'), d.catDist || []);
  wcs_index_line(document.querySelector('.wcs_chart_trend'), d.trend || []);
}

// 请求仪表盘统计接口，失败时用后端 msg 或固定文案提示
async function wcs_index_load() {
  const res = await wcs_admin_api('/api/admin/stat/overview');
  if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '统计加载失败'); return; }
  wcs_index_render(res.data);
}

// 页面初始化：先做后台登录校验（未通过直接结束），再加载数据并监听窗口缩放
function wcs_index_init() {
  if (!wcs_admin_init('index')) return;
  wcs_index_load();
  let timer = null;
  window.addEventListener('resize', function () {
    // 防抖：窗口拖动时会连续触发 resize，200ms 内只重绘最后一次，避免反复重建 canvas
    clearTimeout(timer);
    timer = setTimeout(function () { if (wcs_index_data) wcs_index_render(wcs_index_data); }, 200);
  });
}

// DOM 解析完成后启动仪表盘
document.addEventListener('DOMContentLoaded', wcs_index_init);
