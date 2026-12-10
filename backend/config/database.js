/**
 * 数据库连接配置（MySQL 连接池）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/* 连接池：凭据全部来自 backend/.env，代码中不出现明文密码 */
const wcs_pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  dateStrings: true,
});

/* 统一查询封装：返回结果行数组 */
async function wcs_query(sql, params) {
  const [rows] = await wcs_pool.query(sql, params || []);
  return rows;
}

/* 查询单行 */
async function wcs_queryOne(sql, params) {
  const rows = await wcs_query(sql, params);
  return rows[0] || null;
}

/* 执行写入，返回 { insertId, affectedRows } */
async function wcs_execute(sql, params) {
  const [result] = await wcs_pool.execute(sql, params || []);
  return result;
}

module.exports = { wcs_pool, wcs_query, wcs_queryOne, wcs_execute };
