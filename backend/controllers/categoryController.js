/**
 * 分类控制器
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/categoryModel');
const { wcs_ok, wcs_fail, wcs_pageArgs } = require('../utils/response');

/* GET /api/category/list —— 前台全部分类 */
async function wcs_list(req, res) {
  const rows = await model.wcs_listAll();
  res.json(wcs_ok(rows));
}

/* GET /api/admin/category —— 后台分页列表 */
async function wcs_adminList(req, res) {
  const a = wcs_pageArgs(req.query);
  const rows = await model.wcs_adminList(a.kw, a.size, a.offset);
  const total = (await model.wcs_adminCount(a.kw)).total;
  res.json(wcs_ok({ list: rows, total, page: a.page, size: a.size }));
}

/* POST /api/admin/category —— 新增 */
async function wcs_adminCreate(req, res) {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const code = String(b.code || '').trim();
  if (!name || !code) return res.json(wcs_fail(400, '名称与英文标识不能为空'));
  if (await model.wcs_findByCode(code)) return res.json(wcs_fail(400, '英文标识已存在'));
  const r = await model.wcs_create(name, code, Number(b.sort) || 0);
  res.json(wcs_ok({ id: r.insertId }, '新增成功'));
}

/* PUT /api/admin/category/:id —— 修改 */
async function wcs_adminUpdate(req, res) {
  const id = Number(req.params.id);
  const row = await model.wcs_findById(id);
  if (!row) return res.json(wcs_fail(404, '分类不存在'));
  const b = req.body || {};
  const name = b.name == null ? row.name : String(b.name).trim();
  const code = b.code == null ? row.code : String(b.code).trim();
  const dup = await model.wcs_findByCode(code);
  if (dup && Number(dup.id) !== id) return res.json(wcs_fail(400, '英文标识已存在'));
  await model.wcs_update(id, name, code, b.sort == null ? row.sort : Number(b.sort));
  res.json(wcs_ok(null, '更新成功'));
}

/* DELETE /api/admin/category/:id —— 删除（分类下有内容时禁止） */
async function wcs_adminRemove(req, res) {
  const id = Number(req.params.id);
  const used = (await model.wcs_countContents(id)).total;
  if (used) return res.json(wcs_fail(400, '该分类下仍有 ' + used + ' 条内容，请先调整分类'));
  const r = await model.wcs_remove(id);
  if (!r.affectedRows) return res.json(wcs_fail(404, '分类不存在'));
  res.json(wcs_ok(null, '删除成功'));
}

module.exports = { wcs_list, wcs_adminList, wcs_adminCreate, wcs_adminUpdate, wcs_adminRemove };
