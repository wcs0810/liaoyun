/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 用户管理页：用户增删改查 + 关键词搜索 + 分页（函数统一 wcs_users_ 前缀） */

function wcs_users_init() {
  if (!wcs_admin_init('users')) return;
  wcs_crud({
    name: '用户',
    api: '/api/admin/user',
    labelKey: 'username',
    searchTip: '按用户名或昵称搜索',
    columns: [
      { k: 'id', t: 'ID' },
      { k: 'username', t: '用户名' },
      { k: 'nickname', t: '昵称' },
      { k: 'create_time', t: '注册时间' },
    ],
    fields: [
      { k: 'username', label: '用户名', type: 'text', required: true, lockOnEdit: true },
      { k: 'nickname', label: '昵称', type: 'text' },
      { k: 'password', label: '密码（编辑时留空表示不修改）', type: 'password' },
    ],
  });
}

document.addEventListener('DOMContentLoaded', wcs_users_init);
