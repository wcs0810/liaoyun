/**
 * 后台仪表盘统计控制器
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const contentModel = require('../models/contentModel');
const categoryModel = require('../models/categoryModel');
const userModel = require('../models/userModel');
const { wcs_ok } = require('../utils/response');

/* GET /api/admin/stat/overview —— 数量统计 + 分类分布 + 近 7 天趋势 */
async function wcs_overview(req, res) {
  const contentCount = (await contentModel.wcs_total()).total;
  const categoryCount = (await categoryModel.wcs_adminCount('')).total;
  const userCount = (await userModel.wcs_total()).total;

  const catDist = await contentModel.wcs_statByCategory();
  const rows = await contentModel.wcs_statTrend();
  const byDay = {};
  rows.forEach((r) => { byDay[r.d] = Number(r.n); });

  // 以库内最新内容日期为锚点向前取 7 天，避免测试数据日期过期导致趋势为空
  const latest = await contentModel.wcs_latestDate();
  const base = latest && latest.d ? new Date(latest.d + 'T00:00:00') : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const trend = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date(base.getTime() - i * 86400000);
    const key = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
    trend.push({ date: key, count: byDay[key] || 0 });
  }

  res.json(wcs_ok({ contentCount, categoryCount, userCount, catDist, trend }));
}

module.exports = { wcs_overview };
