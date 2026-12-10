﻿/**
 * 仪表盘：统计卡 + 分类分布环形图 + 近 7 天趋势折线图
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 说明：按项目规则禁用第三方图表库，全部使用原生 Canvas 2D 绘制（含图例与悬停提示）
 * 数据来源：GET /api/admin/stat/overview
 */
'use strict';

const wcs_index_colors = ['#d4a574', '#7fb3d5', '#e07a7a', '#8fbf8f', '#c9a0dc', '#e6b85c', '#6fbfbf', '#b0a8d8'];

/* 建立高分屏 Canvas 画布 */
function wcs_index_canvas(host) {
  host.innerHTML = '';
  host.style.position = 'relative';
  const canvas = document.createElement('canvas');
  const rect = host.getBoundingClientRect();
  const w = Math.max(240, Math.floor(rect.width));
  const h = Math.max(200, Math.floor(rect.height));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { canvas, ctx, host, w, h };
}

/* ---------- 分类分布：环形图 + 图例 ---------- */
function wcs_index_donut(host, data) {
  const c = wcs_index_canvas(host);
  const ctx = c.ctx;
  const total = data.reduce(function (s, x) { return s + Number(x.value); }, 0);
  const cx = Math.min(c.w * 0.32, 170);
  const cy = c.h / 2;
  const rOut = Math.min(c.h * 0.34, 92);
  const rIn = rOut * 0.58;

  if (!total) {
    ctx.fillStyle = 'rgba(245,240,232,.45)';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('暂无数据', c.w / 2, c.h / 2);
    return;
  }

  let start = -Math.PI / 2;
  data.forEach(function (item, i) {
    const angle = (Number(item.value) / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOut, start, start + angle);
    ctx.arc(cx, cy, rIn, start + angle, start, true);
    ctx.closePath();
    ctx.fillStyle = wcs_index_colors[i % wcs_index_colors.length];
    ctx.fill();
    ctx.strokeStyle = '#101c2d';
    ctx.lineWidth = 2;
    ctx.stroke();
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
  const lx = cx + rOut + 28;
  const lineH = Math.min(24, (c.h - 20) / data.length);
  let ly = cy - (lineH * data.length) / 2 + 8;
  ctx.textAlign = 'left';
  data.forEach(function (item, i) {
    ctx.fillStyle = wcs_index_colors[i % wcs_index_colors.length];
    ctx.fillRect(lx, ly - 8, 10, 10);
    ctx.fillStyle = 'rgba(245,240,232,.8)';
    ctx.font = '12px sans-serif';
    ctx.fillText(item.name + '　' + item.value + ' 条', lx + 16, ly);
    ly += lineH;
  });
}

/* ---------- 近 7 天趋势：折线 + 面积 + 坐标轴 ---------- */
function wcs_index_line(host, trend) {
  const c = wcs_index_canvas(host);
  const ctx = c.ctx;
  const padL = 40;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const iw = c.w - padL - padR;
  const ih = c.h - padT - padB;
  const values = trend.map(function (t) { return Number(t.count); });
  const maxV = Math.max(1, Math.max.apply(null, values));
  const stepX = trend.length > 1 ? iw / (trend.length - 1) : iw;

  /* 水平网格与 Y 轴刻度 */
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = padT + (ih / 4) * i;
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
  const pts = values.map(function (v, i) {
    return { x: padL + stepX * i, y: padT + ih - (v / maxV) * ih };
  });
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
  let tip = host.querySelector('.wcs_chart_tip');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'wcs_chart_tip';
    tip.style.cssText = 'position:absolute;display:none;padding:4px 8px;border-radius:8px;font-size:12px;' +
      'background:rgba(16,28,45,.95);border:1px solid rgba(212,165,116,.4);color:#f5f0e8;pointer-events:none;white-space:nowrap;';
    host.appendChild(tip);
  }
  c.canvas.addEventListener('mousemove', function (e) {
    const rect = c.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    let near = 0;
    pts.forEach(function (p, i) { if (Math.abs(p.x - mx) < Math.abs(pts[near].x - mx)) near = i; });
    tip.textContent = trend[near].date + '　新增 ' + trend[near].count + ' 条';
    tip.style.display = 'block';
    tip.style.left = Math.max(0, Math.min(c.w - 130, pts[near].x - 60)) + 'px';
    tip.style.top = Math.max(0, pts[near].y - 34) + 'px';
  });
  c.canvas.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
}

/* ---------- 统计卡 ---------- */
function wcs_index_cards(d) {
  const total7 = d.trend.reduce(function (s, t) { return s + t.count; }, 0);
  document.querySelector('.wcs_stat_cards').innerHTML =
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.contentCount + '</div><div class="wcs_stat_label">内容总数</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.categoryCount + '</div><div class="wcs_stat_label">分类总数</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + d.userCount + '</div><div class="wcs_stat_label">注册用户</div></div>' +
    '<div class="wcs_stat_card"><div class="wcs_stat_num">' + total7 + '</div><div class="wcs_stat_label">近 7 天新增</div></div>';
}

let wcs_index_data = null;

function wcs_index_render(d) {
  wcs_index_data = d;
  wcs_index_cards(d);
  wcs_index_donut(document.querySelector('.wcs_chart_cat'), d.catDist || []);
  wcs_index_line(document.querySelector('.wcs_chart_trend'), d.trend || []);
}

async function wcs_index_load() {
  const res = await wcs_admin_api('/api/admin/stat/overview');
  if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '统计加载失败'); return; }
  wcs_index_render(res.data);
}

function wcs_index_init() {
  if (!wcs_admin_init('index')) return;
  wcs_index_load();
  let timer = null;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { if (wcs_index_data) wcs_index_render(wcs_index_data); }, 200);
  });
}

document.addEventListener('DOMContentLoaded', wcs_index_init);
