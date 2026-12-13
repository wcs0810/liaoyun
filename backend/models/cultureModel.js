/**
 * 文化地图 + 文化对比 数据访问层
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-10｜大模型：DeepSeek-V4.1-Flash
 * 用途：为 map.html 和 compare.html 新界面提供后端接口
 */
'use strict';

const { wcs_query, wcs_queryOne } = require('../config/database');

/* ============= 城市坐标（14 市 + 省域通用） =============
   SVG viewBox 800×560 近似坐标；后端维护一份真相，前端 map.html 只消费。
   字段与前端原 WCS_CITIES 一致（id/name/x/y/kw）。 */
const WCS_CITY_COORDS = [
  { id: 'shenyang', name: '沈阳',   x: 340, y: 200, kw: ['沈阳'] },
  { id: 'dalian',   name: '大连',   x: 560, y: 330, kw: ['大连'] },
  { id: 'anshan',   name: '鞍山',   x: 380, y: 310, kw: ['鞍山'] },
  { id: 'fushun',   name: '抚顺',   x: 430, y: 190, kw: ['抚顺'] },
  { id: 'benxi',    name: '本溪',   x: 420, y: 260, kw: ['本溪'] },
  { id: 'dandong',   name: '丹东',   x: 510, y: 370, kw: ['丹东'] },
  { id: 'jinzhou',   name: '锦州',   x: 250, y: 360, kw: ['锦州', '辽西'] },
  { id: 'yingkou',   name: '营口',   x: 340, y: 380, kw: ['营口'] },
  { id: 'fuxin',     name: '阜新',   x: 280, y: 220, kw: ['阜新'] },
  { id: 'liaoyang',  name: '辽阳',   x: 360, y: 255, kw: ['辽阳'] },
  { id: 'panjin',    name: '盘锦',   x: 310, y: 370, kw: ['盘锦', '红海滩'] },
  { id: 'tieling',   name: '铁岭',   x: 330, y: 140, kw: ['铁岭'] },
  { id: 'chaoyang',  name: '朝阳',   x: 240, y: 260, kw: ['朝阳', '牛河梁'] },
  { id: 'huludao',   name: '葫芦岛', x: 180, y: 320, kw: ['葫芦岛', '兴城'] },
  { id: 'general',   name: '省域/民族', x: 660, y: 140, kw: ['满族', '东北', '二人转', '大秧歌', '剪纸', '萨满', '冰嬉', '锡伯族'] },
];

/* 城市归属：根据标题 + 简介 + 详情匹配关键词 */
function wcs_cityOf(row) {
  const hay = (row.wcs_title || '') + ' ' + (row.wcs_intro || '') + ' ' + (row.wcs_detail || '');
  for (let i = 0; i < WCS_CITY_COORDS.length; i++) {
    const c = WCS_CITY_COORDS[i];
    for (let j = 0; j < c.kw.length; j++) {
      if (hay.indexOf(c.kw[j]) > -1) return c.id;
    }
  }
  return 'general';
}

/* 城市列表 + 每市内容数量（一次查完内存分组，避免 N+1） */
async function wcs_cityStats() {
  const rows = await wcs_query(
    'SELECT wcs_id, wcs_title, wcs_intro, wcs_detail FROM wcs_content'
  );
  const groups = {};
  WCS_CITY_COORDS.forEach(function (c) { groups[c.id] = []; });
  rows.forEach(function (r) {
    const cid = wcs_cityOf(r);
    groups[cid].push(r.wcs_id);
  });
  return WCS_CITY_COORDS.map(function (c) {
    return {
      id: c.id, name: c.name, x: c.x, y: c.y,
      count: (groups[c.id] || []).length,
    };
  });
}

/* 某城市的完整内容（带详情、图片） */
async function wcs_cityContents(cityId) {
  if (!WCS_CITY_COORDS.some(function (c) { return c.id === cityId; })) return [];
  const rows = await wcs_query(
    'SELECT wcs_id AS id, wcs_title AS title, wcs_category_id AS category_id, ' +
    'wcs_intro AS intro, wcs_detail AS detail, wcs_image AS image, wcs_sort AS sort ' +
    'FROM wcs_content ORDER BY wcs_sort ASC, wcs_id ASC'
  );
  return rows.filter(function (r) {
    /* 还原成 DB 原始列名来判断（wcs_cityOf 内部用的原始字段） */
    const fakeRow = { wcs_title: r.title, wcs_intro: r.intro, wcs_detail: r.detail };
    return wcs_cityOf(fakeRow) === cityId;
  });
}

/* 单条内容（给 compare 用，带完整 detail） */
async function wcs_contentById(id) {
  return wcs_queryOne(
    'SELECT wcs_id AS id, wcs_title AS title, wcs_category_id AS category_id, ' +
    'wcs_intro AS intro, wcs_detail AS detail, wcs_image AS image, wcs_sort AS sort ' +
    'FROM wcs_content WHERE wcs_id = ?',
    [id]
  );
}

/* 提取所有条目（给 compare 的下拉选项用） */
async function wcs_allContent() {
  return wcs_query(
    'SELECT wcs_id AS id, wcs_title AS title, wcs_category_id AS category_id, ' +
    'wcs_intro AS intro FROM wcs_content ORDER BY wcs_category_id ASC, wcs_sort ASC'
  );
}

/* ============ 词汇分析（给 compare 用） ============ */

/* 从文本中提取两字中文词集合 */
function wcs_terms(s) {
  const set = new Set();
  for (let i = 0; i < s.length - 1; i++) {
    const seg = s.slice(i, i + 2);
    if (/[\u4e00-\u9fa5]{2}/.test(seg)) set.add(seg);
  }
  return Array.from(set);
}

/* 计算相似度（Jaccard）、共同词、各自独有词 */
function wcs_compareTexts(a, b) {
  const sa = new Set(wcs_terms(a));
  const sb = new Set(wcs_terms(b));
  const intersection = [];
  const onlyA = []; const onlyB = [];
  sa.forEach(function (t) {
    if (sb.has(t)) intersection.push(t); else onlyA.push(t);
  });
  sb.forEach(function (t) {
    if (!sa.has(t)) onlyB.push(t);
  });
  const union = sa.size + sb.size - intersection.length;
  const sim = union ? Math.round(intersection.length / union * 100) : 0;
  return {
    similarity: sim,
    intersection, onlyA, onlyB,
    countA: sa.size, countB: sb.size,
  };
}

/* 推荐最相关条目：同分类优先，其次共同词数量 */
async function wcs_related(id, limit) {
  limit = limit || 4;
  const src = await wcs_contentById(id);
  if (!src) return [];
  const pool = await wcs_allContent();
  const candidates = pool.filter(function (r) { return r.id !== src.id; });
  const scores = candidates.map(function (r) {
    let score = 0;
    if (r.category_id === src.category_id) score += 50;
    const sameTitle = (src.title || '').split('').filter(function (c) { return (r.title || '').indexOf(c) > -1; }).length;
    score += sameTitle;
    score += wcs_compareTexts(src.intro || '', r.intro || '').intersection.length * 2;
    return { row: r, score };
  });
  scores.sort(function (a, b) { return b.score - a.score; });
  return scores.slice(0, limit).map(function (s) { return s.row; });
}

module.exports = {
  WCS_CITY_COORDS, wcs_cityStats, wcs_cityContents,
  wcs_contentById, wcs_allContent, wcs_compareTexts, wcs_related,
};
