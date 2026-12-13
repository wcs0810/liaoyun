/**
 * 用户数据模型（表 wcs_user）与密码哈希工具
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const crypto = require('crypto');
const { wcs_query, wcs_queryOne, wcs_execute } = require('../config/database');

/* 密码加密存储（scrypt + 随机盐），返回 "salt:hash" */
function wcs_hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return salt + ':' + hash;
}

/* 校验密码 */
function wcs_verifyPassword(plain, stored) {
  if (!stored || stored.indexOf(':') === -1) return false;
  const parts = stored.split(':');
  const calc = crypto.scryptSync(String(plain), parts[0], 64).toString('hex');
  const a = Buffer.from(calc);
  const b = Buffer.from(parts[1]);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function wcs_findByUsername(username) {
  return wcs_queryOne(
    'SELECT wcs_id AS id, wcs_username AS username, wcs_password AS password, wcs_nickname AS nickname, wcs_role AS role FROM wcs_user WHERE wcs_username = ?',
    [username]
  );
}

function wcs_findById(id) {
  return wcs_queryOne(
    'SELECT wcs_id AS id, wcs_username AS username, wcs_nickname AS nickname, wcs_role AS role, wcs_create_time AS create_time FROM wcs_user WHERE wcs_id = ?',
    [id]
  );
}

function wcs_create(username, password, nickname) {
  return wcs_execute('INSERT INTO wcs_user (wcs_username, wcs_password, wcs_nickname, wcs_role) VALUES (?, ?, ?, ?)', [
    username, wcs_hashPassword(password), nickname, 'user',
  ]);
}

function wcs_adminList(kw, size, offset) {
  const like = '%' + kw + '%';
  return wcs_query(
    `SELECT wcs_id AS id, wcs_username AS username, wcs_nickname AS nickname, wcs_role AS role, wcs_create_time AS create_time
       FROM wcs_user WHERE (? = '' OR wcs_username LIKE ? OR wcs_nickname LIKE ?)
      ORDER BY wcs_id ASC LIMIT ? OFFSET ?`,
    [kw, like, like, size, offset]
  );
}

function wcs_adminCount(kw) {
  const like = '%' + kw + '%';
  return wcs_queryOne(
    "SELECT COUNT(*) AS total FROM wcs_user WHERE (? = '' OR wcs_username LIKE ? OR wcs_nickname LIKE ?)",
    [kw, like, like]
  );
}

function wcs_update(id, nickname, password) {
  if (password) {
    return wcs_execute('UPDATE wcs_user SET wcs_nickname = ?, wcs_password = ? WHERE wcs_id = ?', [
      nickname, wcs_hashPassword(password), id,
    ]);
  }
  return wcs_execute('UPDATE wcs_user SET wcs_nickname = ? WHERE wcs_id = ?', [nickname, id]);
}

function wcs_remove(id) {
  return wcs_execute('DELETE FROM wcs_user WHERE wcs_id = ?', [id]);
}

function wcs_total() {
  return wcs_queryOne('SELECT COUNT(*) AS total FROM wcs_user');
}

module.exports = {
  wcs_hashPassword, wcs_verifyPassword, wcs_findByUsername, wcs_findById,
  wcs_create, wcs_adminList, wcs_adminCount, wcs_update, wcs_remove, wcs_total,
};
