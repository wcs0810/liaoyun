/**
 * 统一 JSON 响应封装
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 格式：{ code: 0, msg: '提示信息', data: {} }，code=0 成功，非 0 失败
 */
'use strict';

function wcs_ok(data, msg) {
  return { code: 0, msg: msg || 'ok', data: data === undefined ? null : data };
}

function wcs_fail(code, msg, data) {
  return { code: code || 1, msg: msg || '操作失败', data: data === undefined ? null : data };
}

/* 分页参数归一化 */
function wcs_pageArgs(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const size = Math.min(50, Math.max(1, parseInt(query.size, 10) || 8));
  return { page, size, kw: String(query.kw || '').trim(), offset: (page - 1) * size };
}

module.exports = { wcs_ok, wcs_fail, wcs_pageArgs };
