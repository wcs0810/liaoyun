/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 内容管理页：分类下拉 + 内容增删改查 + 关键词搜索 + 分页（函数统一 wcs_contents_ 前缀） */

// 弹窗渲染前的准备工作：给"所属分类"下拉框补上可选项
// 由通用 CRUD 的 openForm 在每次打开弹窗时调用，因此这里先判断 options 是否已存在，
// 有就直接返回，避免每次打开弹窗都重复请求分类接口
async function wcs_contents_prepare(fields) {
  // 从字段配置里找出 category_id 那一项，找不到（或已经填过选项）就不处理
  const catField = fields.find(function (f) { return f.k === 'category_id'; });
  if (!catField || catField.options) return;
  const res = await wcs_admin_api('/api/category/list');
  if (res && res.code === 0 && Array.isArray(res.data)) {
    // 把后端分类转换成下拉需要的 { v: 值, t: 显示文本 } 结构
    catField.options = res.data.map(function (c) { return { v: c.id, t: c.name }; });
  }
}

// 内容管理页初始化：先过后台登录校验，再把本页的表单/表格配置交给通用 CRUD 控制器
// 各字段含义：api 为增删改查的接口前缀，columns 是表格列，fields 是新增/编辑弹窗的字段
function wcs_contents_init() {
  if (!wcs_admin_init('contents')) return;
  wcs_crud({
    name: '内容',
    api: '/api/admin/content',
    // labelKey 用于删除确认弹窗里显示"确定删除「标题」吗"
    labelKey: 'title',
    searchTip: '按标题或简介搜索',
    // prepare 是弹窗打开前的钩子，这里专门用来加载分类下拉选项
    prepare: wcs_contents_prepare,
    columns: [
      { k: 'id', t: 'ID' },
      { k: 'title', t: '标题' },
      // render 可自定义单元格内容：分类名包一层徽章样式，空值显示"未分类"
      { k: 'category_name', t: '分类', render: function (r) { return '<span class="wcs_badge_cat">' + wcs_esc(r.category_name || '未分类') + '</span>'; } },
      // 简介太长会把表格撑开，这里截取前 24 个字显示
      { k: 'intro', t: '简介', render: function (r) { return wcs_esc((r.intro || '').slice(0, 24)); } },
      { k: 'sort', t: '排序' },
      { k: 'create_time', t: '创建时间' },
    ],
    fields: [
      { k: 'title', label: '标题', type: 'text', required: true },
      { k: 'category_id', label: '所属分类', type: 'select', required: true },
      { k: 'intro', label: '简介', type: 'text' },
      // textarea 用于正文，便于多行输入
      { k: 'detail', label: '正文', type: 'textarea' },
      // type: image 表示"点按钮选本地图片"，选完自动上传并把路径存进本字段（不用手填路径）
      { k: 'image', label: '封面图', type: 'image' },
      // def 是新增时的默认值，排序默认 0
      { k: 'sort', label: '排序', type: 'number', def: 0 },
    ],
  });
}

// DOM 就绪后初始化内容管理页
document.addEventListener('DOMContentLoaded', wcs_contents_init);
