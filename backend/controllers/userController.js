/**
 * 用户控制器：注册、登录、登出、个人信息、后台用户管理
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const model = require('../models/userModel');
const auth = require('../middlewares/auth');
const { wcs_ok, wcs_fail, wcs_pageArgs } = require('../utils/response');

/* POST /api/user/register —— 注册（角色由后端强制为 user，不信任前端传入的 role） */
async function wcs_register(req, res) {
  const b = req.body || {};
  const username = String(b.username || '').trim();
  const password = String(b.password || '');
  const nickname = String(b.nickname || '').trim() || username;
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) return res.json(wcs_fail(400, '用户名须为 3-16 位字母、数字或下划线'));
  if (password.length < 6) return res.json(wcs_fail(400, '密码长度至少 6 位'));
  if (await model.wcs_findByUsername(username)) return res.json(wcs_fail(400, '用户名已存在'));
  const r = await model.wcs_create(username, password, nickname);
  /* 注册用户一律为普通角色 user，禁止绕过后端提升权限 */
  const token = auth.wcs_issueToken({ id: r.insertId, username, nickname, role: 'user' });
  res.json(wcs_ok({
    token,
    user: { id: r.insertId, username, nickname, role: 'user' },
  }, '注册成功'));
}

/* POST /api/user/login —— 登录（管理员额外下发 Cookie） */
async function wcs_login(req, res) {
  const b = req.body || {};
  const username = String(b.username || '').trim();
  const password = String(b.password || '');
  const user = await model.wcs_findByUsername(username);
  if (!user || !model.wcs_verifyPassword(password, user.password)) {
    return res.json(wcs_fail(400, '用户名或密码错误'));
  }
  /* 登录鉴权核心：以 DB 中的 wcs_role 为准，不信任任何前端输入 */
  const token = auth.wcs_issueToken(user);
  if (auth.wcs_isAdmin(user)) auth.wcs_setAdminCookie(res, token);
  res.json(wcs_ok({
    token,
    user: { id: user.id, username: user.username, nickname: user.nickname, role: user.role },
  }, '登录成功'));
}

/* POST /api/user/logout —— 登出 */
async function wcs_logout(req, res) {
  auth.wcs_revokeToken(req);
  auth.wcs_clearAdminCookie(res);
  res.json(wcs_ok(null, '已退出登录'));
}

/* GET /api/user/info —— 当前用户（返回 role 供前端路由守卫使用） */
async function wcs_info(req, res) {
  const row = await model.wcs_findById(req.wcs_user.id);
  if (!row) return res.json(wcs_fail(401, '未登录'));
  res.json(wcs_ok(row));
}

/* GET /api/admin/user —— 后台分页列表 */
async function wcs_adminList(req, res) {
  const a = wcs_pageArgs(req.query);
  const rows = await model.wcs_adminList(a.kw, a.size, a.offset);
  const total = (await model.wcs_adminCount(a.kw)).total;
  res.json(wcs_ok({ list: rows, total, page: a.page, size: a.size }));
}

/* POST /api/admin/user —— 新增用户 */
async function wcs_adminCreate(req, res) {
  const b = req.body || {};
  const username = String(b.username || '').trim();
  const password = String(b.password || '');
  if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) return res.json(wcs_fail(400, '用户名须为 3-16 位字母、数字或下划线'));
  if (password.length < 6) return res.json(wcs_fail(400, '密码长度至少 6 位'));
  if (await model.wcs_findByUsername(username)) return res.json(wcs_fail(400, '用户名已存在'));
  const r = await model.wcs_create(username, password, String(b.nickname || '').trim() || username);
  res.json(wcs_ok({ id: r.insertId }, '新增成功'));
}

/* PUT /api/admin/user/:id —— 修改用户 */
async function wcs_adminUpdate(req, res) {
  const id = Number(req.params.id);
  const row = await model.wcs_findById(id);
  if (!row) return res.json(wcs_fail(404, '用户不存在'));
  const b = req.body || {};
  const nickname = b.nickname == null ? row.nickname : String(b.nickname).trim();
  const password = b.password ? String(b.password) : '';
  if (password && password.length < 6) return res.json(wcs_fail(400, '密码长度至少 6 位'));
  await model.wcs_update(id, nickname, password);
  res.json(wcs_ok(null, '更新成功'));
}

/* DELETE /api/admin/user/:id —— 删除用户（admin 禁止删除） */
async function wcs_adminRemove(req, res) {
  const id = Number(req.params.id);
  const row = await model.wcs_findById(id);
  if (!row) return res.json(wcs_fail(404, '用户不存在'));
  if (row.username === 'admin') return res.json(wcs_fail(400, '管理员账号不可删除'));
  await model.wcs_remove(id);
  res.json(wcs_ok(null, '删除成功'));
}

module.exports = {
  wcs_register, wcs_login, wcs_logout, wcs_info,
  wcs_adminList, wcs_adminCreate, wcs_adminUpdate, wcs_adminRemove,
};
