/**
 * 统一 JSON 响应封装
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 格式：{ code: 0, msg: '提示信息', data: {} }，code=0 成功，非 0 失败
 *
 * 为什么统一：前端 wcs_api() 只写一套判断逻辑即可——
 *   code === 0  → 取 data 渲染
 *   code !== 0  → 直接 toast(msg)
 * 示例：
 *   成功：res.json(wcs_ok({ list, total }));            → { code:0, msg:'ok', data:{...} }
 *   失败：res.json(wcs_fail(400, '标题不能为空'));        → { code:400, msg:'标题不能为空', data:null }
 *   业务码约定：400 参数/校验错误，401 未登录，403 无权限，404 资源不存在，500 服务器错误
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
