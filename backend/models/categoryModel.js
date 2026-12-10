/**
 * 分类数据模型（表 wcs_category）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const { wcs_query, wcs_queryOne, wcs_execute } = require('../config/database');

/* 前台：全部分类 */
function wcs_listAll() {
  return wcs_query(
    'SELECT wcs_id AS id, wcs_name AS name, wcs_code AS code, wcs_sort AS sort FROM wcs_category ORDER BY wcs_sort ASC'
  );
}

/* 后台：分类列表（搜索 + 分页 + 内容数量） */
function wcs_adminList(kw, size, offset) {
  const like = '%' + kw + '%';
  return wcs_query(
    `SELECT c.wcs_id AS id, c.wcs_name AS name, c.wcs_code AS code, c.wcs_sort AS sort,
            (SELECT COUNT(*) FROM wcs_content t WHERE t.wcs_category_id = c.wcs_id) AS content_count
       FROM wcs_category c
      WHERE (? = '' OR c.wcs_name LIKE ? OR c.wcs_code LIKE ?)
      ORDER BY c.wcs_sort ASC LIMIT ? OFFSET ?`,
    [kw, like, like, size, offset]
  );
}

function wcs_adminCount(kw) {
  const like = '%' + kw + '%';
  return wcs_queryOne(
    "SELECT COUNT(*) AS total FROM wcs_category c WHERE (? = '' OR c.wcs_name LIKE ? OR c.wcs_code LIKE ?)",
    [kw, like, like]
  );
}

function wcs_findById(id) {
  return wcs_queryOne(
    'SELECT wcs_id AS id, wcs_name AS name, wcs_code AS code, wcs_sort AS sort FROM wcs_category WHERE wcs_id = ?',
    [id]
  );
}

function wcs_findByCode(code) {
  return wcs_queryOne('SELECT wcs_id AS id FROM wcs_category WHERE wcs_code = ?', [code]);
}

function wcs_create(name, code, sort) {
  return wcs_execute('INSERT INTO wcs_category (wcs_name, wcs_code, wcs_sort) VALUES (?, ?, ?)', [name, code, sort]);
}

function wcs_update(id, name, code, sort) {
  return wcs_execute('UPDATE wcs_category SET wcs_name = ?, wcs_code = ?, wcs_sort = ? WHERE wcs_id = ?', [
    name, code, sort, id,
  ]);
}

function wcs_remove(id) {
  return wcs_execute('DELETE FROM wcs_category WHERE wcs_id = ?', [id]);
}

function wcs_countContents(id) {
  return wcs_queryOne('SELECT COUNT(*) AS total FROM wcs_content WHERE wcs_category_id = ?', [id]);
}

module.exports = {
  wcs_listAll, wcs_adminList, wcs_adminCount, wcs_findById, wcs_findByCode,
  wcs_create, wcs_update, wcs_remove, wcs_countContents,
};
