/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 分类管理页：分类增删改查 + 关键词搜索 + 分页（函数统一 wcs_categories_ 前缀） */

function wcs_categories_init() {
  if (!wcs_admin_init('categories')) return;
  wcs_crud({
    name: '分类',
    api: '/api/admin/category',
    labelKey: 'name',
    searchTip: '按名称或英文标识搜索',
    columns: [
      { k: 'id', t: 'ID' },
      { k: 'name', t: '分类名称', render: function (r) { return '<span class="wcs_badge_cat">' + wcs_esc(r.name) + '</span>'; } },
      { k: 'code', t: '英文标识' },
      { k: 'sort', t: '排序' },
      { k: 'content_count', t: '内容数' },
    ],
    fields: [
      { k: 'name', label: '分类名称', type: 'text', required: true },
      { k: 'code', label: '英文标识', type: 'text', required: true },
      { k: 'sort', label: '排序', type: 'number', def: 0 },
    ],
  });
}

document.addEventListener('DOMContentLoaded', wcs_categories_init);
