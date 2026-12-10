/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 内容管理页：分类下拉 + 内容增删改查 + 关键词搜索 + 分页（函数统一 wcs_contents_ 前缀） */

async function wcs_contents_prepare(fields) {
  const catField = fields.find(function (f) { return f.k === 'category_id'; });
  if (!catField || catField.options) return;
  const res = await wcs_admin_api('/api/category/list');
  if (res && res.code === 0 && Array.isArray(res.data)) {
    catField.options = res.data.map(function (c) { return { v: c.id, t: c.name }; });
  }
}

function wcs_contents_init() {
  if (!wcs_admin_init('contents')) return;
  wcs_crud({
    name: '内容',
    api: '/api/admin/content',
    labelKey: 'title',
    searchTip: '按标题或简介搜索',
    prepare: wcs_contents_prepare,
    columns: [
      { k: 'id', t: 'ID' },
      { k: 'title', t: '标题' },
      { k: 'category_name', t: '分类', render: function (r) { return '<span class="wcs_badge_cat">' + wcs_esc(r.category_name || '未分类') + '</span>'; } },
      { k: 'intro', t: '简介', render: function (r) { return wcs_esc((r.intro || '').slice(0, 24)); } },
      { k: 'sort', t: '排序' },
      { k: 'create_time', t: '创建时间' },
    ],
    fields: [
      { k: 'title', label: '标题', type: 'text', required: true },
      { k: 'category_id', label: '所属分类', type: 'select', required: true },
      { k: 'intro', label: '简介', type: 'text' },
      { k: 'detail', label: '正文', type: 'textarea' },
      { k: 'image', label: '封面图路径', type: 'text' },
      { k: 'sort', label: '排序', type: 'number', def: 0 },
    ],
  });
}

document.addEventListener('DOMContentLoaded', wcs_contents_init);
