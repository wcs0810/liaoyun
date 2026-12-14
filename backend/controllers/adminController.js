/**
 * 后台仪表盘统计控制器
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const fs = require('fs');
const path = require('path');
const contentModel = require('../models/contentModel');
const categoryModel = require('../models/categoryModel');
const userModel = require('../models/userModel');
const { wcs_ok, wcs_fail } = require('../utils/response');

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

/* POST /api/admin/upload —— 后台图片上传（前端选图后以 base64 提交，不引入 multer）
   入参（JSON）：data = "data:image/png;base64,...."（前端 FileReader 读出的 dataURL）
   返回：data = { url, size }，url 形如 images/upload_1734000000_ab12c.jpg，可直接存进内容表的 image 字段
   做法：校验前缀与扩展名 → base64 解码 → 以随机文件名写入 frontend/images/ → 返回相对路径
   安全：只接受 4 种位图格式、解码后不超过 4MB、文件名完全由服务端生成（杜绝路径穿越） */
async function wcs_upload(req, res) {
  const data = (req.body && req.body.data) || '';
  // dataURL 形如 data:image/jpeg;base64,xxxx，用正则一次性取出图片类型和正文
  const m = /^data:image\/(png|jpe?g|gif|webp);base64,([\s\S]+)$/i.exec(data);
  if (!m) return res.json(wcs_fail(400, '只支持 jpg / png / gif / webp 格式的图片'));

  const ext = m[1].toLowerCase().replace('jpeg', 'jpg');
  const buf = Buffer.from(m[2], 'base64');
  if (!buf.length) return res.json(wcs_fail(400, '图片内容为空'));
  if (buf.length > 4 * 1024 * 1024) return res.json(wcs_fail(400, '图片不能超过 4MB'));

  // 文件名由服务端生成：时间戳 + 5 位随机串，避免同名覆盖，也不信任前端传来的文件名
  const name = 'upload_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) + '.' + ext;
  const dir = path.join(__dirname, '..', '..', 'frontend', 'images');
  fs.writeFileSync(path.join(dir, name), buf);

  res.json(wcs_ok({ url: 'images/' + name, size: buf.length }, '上传成功'));
}

module.exports = { wcs_overview, wcs_upload };
