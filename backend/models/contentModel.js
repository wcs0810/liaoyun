/**
 * 内容数据模型（表 wcs_content）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const { wcs_query, wcs_queryOne, wcs_execute } = require('../config/database');

const WCS_FIELDS =
  'wcs_id AS id, wcs_title AS title, wcs_category_id AS category_id, wcs_intro AS intro, ' +
  'wcs_image AS image, wcs_sort AS sort, wcs_create_time AS create_time';

/* 前台：内容列表（可按分类过滤） */
function wcs_list(category, size, offset) {
  return wcs_query(
    `SELECT ${WCS_FIELDS} FROM wcs_content
      WHERE (? = 0 OR wcs_category_id = ?)
      ORDER BY wcs_sort ASC, wcs_id ASC LIMIT ? OFFSET ?`,
    [category, category, size, offset]
  );
}

function wcs_countAll(category) {
  return wcs_queryOne('SELECT COUNT(*) AS total FROM wcs_content WHERE (? = 0 OR wcs_category_id = ?)', [
    category, category,
  ]);
}

/* 前台：内容详情 */
function wcs_findById(id) {
  return wcs_queryOne(
    `SELECT ${WCS_FIELDS}, wcs_detail AS detail FROM wcs_content WHERE wcs_id = ?`,
    [id]
  );
}

/* 前台：关键词搜索 */
function wcs_search(kw, size, offset) {
  const like = '%' + kw + '%';
  return wcs_query(
    `SELECT ${WCS_FIELDS} FROM wcs_content
      WHERE wcs_title LIKE ? OR wcs_intro LIKE ? OR wcs_detail LIKE ?
      ORDER BY wcs_sort ASC, wcs_id ASC LIMIT ? OFFSET ?`,
    [like, like, like, size, offset]
  );
}

function wcs_searchCount(kw) {
  const like = '%' + kw + '%';
  return wcs_queryOne(
    'SELECT COUNT(*) AS total FROM wcs_content WHERE wcs_title LIKE ? OR wcs_intro LIKE ? OR wcs_detail LIKE ?',
    [like, like, like]
  );
}

/* 后台：内容列表（搜索 + 分页 + 所属分类名称） */
function wcs_adminList(kw, size, offset) {
  const like = '%' + kw + '%';
  return wcs_query(
    `SELECT t.wcs_id AS id, t.wcs_title AS title, t.wcs_category_id AS category_id, t.wcs_intro AS intro,
            t.wcs_detail AS detail, t.wcs_image AS image, t.wcs_sort AS sort, t.wcs_create_time AS create_time,
            c.wcs_name AS category_name
       FROM wcs_content t LEFT JOIN wcs_category c ON c.wcs_id = t.wcs_category_id
      WHERE (? = '' OR t.wcs_title LIKE ? OR t.wcs_intro LIKE ?)
      ORDER BY t.wcs_id DESC LIMIT ? OFFSET ?`,
    [kw, like, like, size, offset]
  );
}

function wcs_adminCount(kw) {
  const like = '%' + kw + '%';
  return wcs_queryOne(
    "SELECT COUNT(*) AS total FROM wcs_content t WHERE (? = '' OR t.wcs_title LIKE ? OR t.wcs_intro LIKE ?)",
    [kw, like, like]
  );
}

function wcs_create(body) {
  return wcs_execute(
    'INSERT INTO wcs_content (wcs_title, wcs_category_id, wcs_intro, wcs_detail, wcs_image, wcs_sort) VALUES (?, ?, ?, ?, ?, ?)',
    [body.title, body.category_id, body.intro, body.detail, body.image, body.sort]
  );
}

function wcs_update(id, body) {
  return wcs_execute(
    'UPDATE wcs_content SET wcs_title = ?, wcs_category_id = ?, wcs_intro = ?, wcs_detail = ?, wcs_image = ?, wcs_sort = ? WHERE wcs_id = ?',
    [body.title, body.category_id, body.intro, body.detail, body.image, body.sort, id]
  );
}

function wcs_remove(id) {
  return wcs_execute('DELETE FROM wcs_content WHERE wcs_id = ?', [id]);
}

/* 统计：各分类内容数量 */
function wcs_statByCategory() {
  return wcs_query(
    `SELECT c.wcs_id AS id, c.wcs_name AS name, COUNT(t.wcs_id) AS value
       FROM wcs_category c LEFT JOIN wcs_content t ON t.wcs_category_id = c.wcs_id
      GROUP BY c.wcs_id, c.wcs_name ORDER BY c.wcs_sort ASC`
  );
}

/* 统计：近 7 天新增（以库内最新日期为锚点） */
function wcs_statTrend() {
  return wcs_query(
    `SELECT DATE_FORMAT(wcs_create_time, '%Y-%m-%d') AS d, COUNT(*) AS n
       FROM wcs_content GROUP BY DATE_FORMAT(wcs_create_time, '%Y-%m-%d')`
  );
}

function wcs_latestDate() {
  return wcs_queryOne("SELECT DATE_FORMAT(MAX(wcs_create_time), '%Y-%m-%d') AS d FROM wcs_content");
}

function wcs_total() {
  return wcs_queryOne('SELECT COUNT(*) AS total FROM wcs_content');
}

module.exports = {
  wcs_list, wcs_countAll, wcs_findById, wcs_search, wcs_searchCount,
  wcs_adminList, wcs_adminCount, wcs_create, wcs_update, wcs_remove,
  wcs_statByCategory, wcs_statTrend, wcs_latestDate, wcs_total,
};
