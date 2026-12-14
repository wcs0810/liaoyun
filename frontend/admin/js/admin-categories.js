/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 分类管理页：分类增删改查 + 关键词搜索 + 分页（函数统一 wcs_categories_ 前缀） */

// 分类管理页初始化：先做后台登录校验，再把本页的表格列与表单字段配置交给通用 CRUD 控制器
// 分类是内容表的字典表，code 为英文标识，content_count 由后端统计该分类下有多少条内容
function wcs_categories_init() {
  if (!wcs_admin_init('categories')) return;
  wcs_crud({
    name: '分类',
    api: '/api/admin/category',
    // 删除确认框里显示分类名称
    labelKey: 'name',
    searchTip: '按名称或英文标识搜索',
    columns: [
      { k: 'id', t: 'ID' },
      // 自定义渲染：分类名套上徽章样式，长名字也不会把表格撑乱
      { k: 'name', t: '分类名称', render: function (r) { return '<span class="wcs_badge_cat">' + wcs_esc(r.name) + '</span>'; } },
      // content_count 是后端子查询得到的数量，只读展示，不可编辑
      { k: 'code', t: '英文标识' },
      { k: 'sort', t: '排序' },
      { k: 'content_count', t: '内容数' },
    ],
    fields: [
      { k: 'name', label: '分类名称', type: 'text', required: true },
      { k: 'code', label: '英文标识', type: 'text', required: true },
      // 数字类型的输入框，新增时默认排序值为 0
      { k: 'sort', label: '排序', type: 'number', def: 0 },
    ],
  });
}

// DOM 就绪后初始化分类管理页
document.addEventListener('DOMContentLoaded', wcs_categories_init);
