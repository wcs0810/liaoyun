/**
 * 文化地图 + 文化对比 控制器（为 map.html / compare.html 提供后端接口）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-10｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/cultureModel');
const { wcs_ok, wcs_fail } = require('../utils/response');

/* GET /api/culture/cities —— 十四市 + 坐标 + 每市文化遗产数量 */
async function wcs_cities(req, res) {
  const list = await model.wcs_cityStats();
  const withContent = list.filter(function (c) { return c.count > 0; }).length;
  const total = list.reduce(function (s, c) { return s + c.count; }, 0);
  res.json(wcs_ok({ list, withContent, total }));
}

/* GET /api/culture/city/:cityId —— 某市完整内容（带 detail + image） */
async function wcs_cityContents(req, res) {
  const cityId = String(req.params.cityId || '');
  if (!model.WCS_CITY_COORDS.some(function (c) { return c.id === cityId; })) {
    return res.json(wcs_fail(400, '未知城市：' + cityId));
  }
  const list = await model.wcs_cityContents(cityId);
  const city = model.WCS_CITY_COORDS.find(function (c) { return c.id === cityId; });
  res.json(wcs_ok({ city, list }));
}

/* GET /api/culture/all —— 下拉框用的精简列表（id/title/category_id） */
async function wcs_all(req, res) {
  const list = await model.wcs_allContent();
  res.json(wcs_ok({ list }));
}

/* GET /api/culture/compare?a=1&b=9 —— 后端计算两条目对比结果 */
async function wcs_compare(req, res) {
  const idA = parseInt(req.query.a, 10) || 0;
  const idB = parseInt(req.query.b, 10) || 0;
  if (!idA || !idB) return res.json(wcs_fail(400, '请提供 a 和 b 两个条目 id'));
  if (idA === idB) return res.json(wcs_fail(400, '请选择两个不同的条目'));

  const [a, b] = await Promise.all([model.wcs_contentById(idA), model.wcs_contentById(idB)]);
  if (!a) return res.json(wcs_fail(404, '条目 A 不存在（id=' + idA + '）'));
  if (!b) return res.json(wcs_fail(404, '条目 B 不存在（id=' + idB + '）'));

  /* 合并简介 + 详细介绍做词汇分析 */
  const aText = (a.intro || '') + '。' + (a.detail || '');
  const bText = (b.intro || '') + '。' + (b.detail || '');
  const analysis = model.wcs_compareTexts(aText, bText);

  res.json(wcs_ok({
    a: {
      id: a.id, title: a.title, category_id: a.category_id,
      intro: a.intro, detail: a.detail, image: a.image, sort: a.sort,
    },
    b: {
      id: b.id, title: b.title, category_id: b.category_id,
      intro: b.intro, detail: b.detail, image: b.image, sort: b.sort,
    },
    analysis: {
      similarity: analysis.similarity,
      intersection: analysis.intersection,
      onlyA: analysis.onlyA,
      onlyB: analysis.onlyB,
      countA: analysis.countA,
      countB: analysis.countB,
    },
  }));
}

/* GET /api/culture/related/:id?limit=4 —— 相关条目推荐（同分类 + 关键词得分） */
async function wcs_related(req, res) {
  const id = parseInt(req.params.id, 10) || 0;
  const limit = Math.min(8, Math.max(1, parseInt(req.query.limit, 10) || 4));
  if (!id) return res.json(wcs_fail(400, '请提供条目 id'));
  const list = await model.wcs_related(id, limit);
  res.json(wcs_ok({ list }));
}

module.exports = { wcs_cities, wcs_cityContents, wcs_all, wcs_compare, wcs_related };
