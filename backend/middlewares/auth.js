/**
 * 鉴权中间件：令牌签发与校验、管理员权限、后台页面服务端拦截
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const crypto = require('crypto');
const { wcs_fail } = require('../utils/response');

/* 令牌表（进程内有效）：token -> { id, username, nickname } */
const wcs_tokens = new Map();
const WCS_ADMIN_COOKIE = 'wcs_admin_token';

function wcs_issueToken(user) {
  const token = crypto.randomBytes(24).toString('hex');
  wcs_tokens.set(token, { id: user.id, username: user.username, nickname: user.nickname });
  return token;
}

function wcs_tokenOf(req) {
  const header = req.headers.authorization || '';
  return header.replace(/^Bearer\s+/i, '').trim();
}

function wcs_userOf(req) {
  const token = wcs_tokenOf(req);
  return token ? wcs_tokens.get(token) || null : null;
}

function wcs_isAdmin(user) {
  return !!user && user.username === 'admin';
}

/* 普通用户鉴权 */
function wcs_requireUser(req, res, next) {
  const user = wcs_userOf(req);
  if (!user) return res.status(401).json(wcs_fail(401, '未登录'));
  req.wcs_user = user;
  next();
}

/* 管理员鉴权 */
function wcs_requireAdmin(req, res, next) {
  const user = wcs_userOf(req);
  if (!wcs_isAdmin(user)) return res.status(401).json(wcs_fail(401, '未登录或无权限'));
  req.wcs_user = user;
  next();
}

/* 管理员登录成功：下发 HttpOnly Cookie，供后台页面服务端拦截使用 */
function wcs_setAdminCookie(res, token) {
  res.setHeader('Set-Cookie', WCS_ADMIN_COOKIE + '=' + token + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400');
}

function wcs_clearAdminCookie(res) {
  res.setHeader('Set-Cookie', WCS_ADMIN_COOKIE + '=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}

function wcs_cookieOf(req, name) {
  const raw = req.headers.cookie || '';
  const hit = raw.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]*)'));
  return hit ? decodeURIComponent(hit[1]) : '';
}

function wcs_adminByCookie(req) {
  const token = wcs_cookieOf(req, WCS_ADMIN_COOKIE);
  return wcs_isAdmin(token ? wcs_tokens.get(token) : null);
}

/* 后台页面拦截：浏览器直接访问 /admin/*.html 不携带 Authorization 头，故以 Cookie 判定 */
function wcs_adminPageGuard(req, res, next) {
  const hit = /^\/admin(?:\/(?:index|contents|categories|users)\.html)?\/?$/.test(req.path);
  if (hit && !wcs_adminByCookie(req)) {
    return res.redirect(302, '/admin/login.html');
  }
  next();
}

function wcs_revokeToken(req) {
  const token = wcs_tokenOf(req);
  if (token) wcs_tokens.delete(token);
}

module.exports = {
  wcs_tokens,
  wcs_issueToken,
  wcs_userOf,
  wcs_isAdmin,
  wcs_requireUser,
  wcs_requireAdmin,
  wcs_setAdminCookie,
  wcs_clearAdminCookie,
  wcs_adminPageGuard,
  wcs_revokeToken,
};
