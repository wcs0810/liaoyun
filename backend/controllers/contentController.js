/**
 * 内容控制器
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/contentModel');
const { wcs_ok, wcs_fail, wcs_pageArgs } = require('../utils/response');

/* GET /api/content/list —— 前台分页列表
   入参：page / size / category（分类 id，0 表示全部）
   返回：{ list, total, page, size }
   实现：先归一化分页参数（页码≥1、每页 1-50），再分别查当页数据与总数，前端据此渲染分页控件 */
async function wcs_list(req, res) {
  const a = wcs_pageArgs(req.query);
  const category = Math.max(0, parseInt(req.query.category, 10) || 0);
  const rows = await model.wcs_list(category, a.size, a.offset);
  const total = (await model.wcs_countAll(category)).total;
  res.json(wcs_ok({ list: rows, total, page: a.page, size: a.size }));
}

/* GET /api/content/detail?id=1 —— 详情 */
async function wcs_detail(req, res) {
  const row = await model.wcs_findById(parseInt(req.query.id, 10) || 0);
  if (!row) return res.json(wcs_fail(404, '内容不存在'));
  res.json(wcs_ok(row));
}

/* GET /api/content/search?kw= —— 搜索
   实现要点：kw 为空时直接返回空结果、不查数据库；非空时 SQL 用 LIKE '%kw%' 同时匹配标题与简介，
            并单独查一次 COUNT(*) 得到命中总数，保证分页准确 */
async function wcs_search(req, res) {
  const a = wcs_pageArgs(req.query);
  if (!a.kw) return res.json(wcs_ok({ list: [], total: 0, page: a.page, size: a.size }));
  const rows = await model.wcs_search(a.kw, a.size, a.offset);
  const total = (await model.wcs_searchCount(a.kw)).total;
  res.json(wcs_ok({ list: rows, total, page: a.page, size: a.size }));
}

/* GET /api/admin/content —— 后台分页列表 */
async function wcs_adminList(req, res) {
  const a = wcs_pageArgs(req.query);
  const rows = await model.wcs_adminList(a.kw, a.size, a.offset);
  const total = (await model.wcs_adminCount(a.kw)).total;
  res.json(wcs_ok({ list: rows, total, page: a.page, size: a.size }));
}

/* GET /api/admin/content/:id —— 后台单条 */
async function wcs_adminDetail(req, res) {
  const row = await model.wcs_findById(Number(req.params.id));
  if (!row) return res.json(wcs_fail(404, '内容不存在'));
  res.json(wcs_ok(row));
}

/* 表单值归一化：把「请求体 b」与「数据库原值 row」合并成完整记录
   作用：PUT 是局部更新，前端只传改过的字段时，没传的字段自动沿用原值，避免被清空 */
function wcs_normalize(b, row) {
  const src = row || {};
  return {
    title: String(b.title == null ? src.title : b.title).trim(),
    category_id: Number(b.category_id) || src.category_id,
    intro: b.intro == null ? src.intro : String(b.intro),
    detail: b.detail == null ? src.detail : String(b.detail),
    image: b.image == null ? (src.image || '') : String(b.image),
    sort: b.sort == null ? (Number(src.sort) || 0) : Number(b.sort),
  };
}

/* POST /api/admin/content —— 新增 */
async function wcs_adminCreate(req, res) {
  const b = req.body || {};
  if (!String(b.title || '').trim()) return res.json(wcs_fail(400, '标题不能为空'));
  if (!Number(b.category_id)) return res.json(wcs_fail(400, '请选择分类'));
  const r = await model.wcs_create(wcs_normalize(b, { intro: '', detail: '', image: '', sort: 0 }));
  res.json(wcs_ok({ id: r.insertId }, '新增成功'));
}

/* PUT /api/admin/content/:id —— 修改 */
async function wcs_adminUpdate(req, res) {
  const id = Number(req.params.id);
  const row = await model.wcs_findById(id);
  if (!row) return res.json(wcs_fail(404, '内容不存在'));
  const data = wcs_normalize(req.body || {}, row);
  if (!data.title) return res.json(wcs_fail(400, '标题不能为空'));
  await model.wcs_update(id, data);
  res.json(wcs_ok(null, '更新成功'));
}

/* DELETE /api/admin/content/:id —— 删除 */
async function wcs_adminRemove(req, res) {
  const r = await model.wcs_remove(Number(req.params.id));
  if (!r.affectedRows) return res.json(wcs_fail(404, '内容不存在'));
  res.json(wcs_ok(null, '删除成功'));
}

module.exports = {
  wcs_list, wcs_detail, wcs_search, wcs_adminList, wcs_adminDetail,
  wcs_adminCreate, wcs_adminUpdate, wcs_adminRemove,
};
