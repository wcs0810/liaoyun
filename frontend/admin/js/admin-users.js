/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 用户管理页：用户增删改查 + 关键词搜索 + 分页（函数统一 wcs_users_ 前缀） */

// 用户管理页初始化：先做后台登录校验，再把表格列与表单字段配置交给通用 CRUD 控制器
// 注意密码字段只在新增时必填，编辑时留空表示保持原密码不变（由后端判断）
function wcs_users_init() {
  if (!wcs_admin_init('users')) return;
  wcs_crud({
    name: '用户',
    api: '/api/admin/user',
    // 删除确认框里显示用户名
    labelKey: 'username',
    searchTip: '按用户名或昵称搜索',
    columns: [
      { k: 'id', t: 'ID' },
      { k: 'username', t: '用户名' },
      { k: 'nickname', t: '昵称' },
      { k: 'create_time', t: '注册时间' },
    ],
    fields: [
      // lockOnEdit：编辑已有用户时把用户名字段设为禁用，防止改出重复账号
      { k: 'username', label: '用户名', type: 'text', required: true, lockOnEdit: true },
      { k: 'nickname', label: '昵称', type: 'text' },
      // 密码用 password 类型输入框，避免明文显示；留空即不修改
      { k: 'password', label: '密码（编辑时留空表示不修改）', type: 'password' },
    ],
  });
}

// DOM 就绪后初始化用户管理页
document.addEventListener('DOMContentLoaded', wcs_users_init);
