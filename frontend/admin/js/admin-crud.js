/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 通用 CRUD 控制器：搜索 + 分页 + 新增/编辑弹窗 + 删除确认（函数统一 wcs_crud_ 前缀） */

/* 弹窗单例 */
function wcs_crud_dialog() {
  let mask = document.querySelector('.wcs_admin_mask');
  if (mask) return mask;
  mask = document.createElement('div');
  mask.className = 'wcs_admin_mask';
  mask.innerHTML =
    '<div class="wcs_admin_dialog">' +
      '<div class="wcs_admin_dialog_title"></div>' +
      '<form class="wcs_admin_form"></form>' +
      '<div class="wcs_admin_dialog_actions">' +
        '<button type="button" class="wcs_btn wcs_btn_ghost wcs_btn_sm wcs_dialog_cancel">取消</button>' +
        '<button type="button" class="wcs_btn wcs_btn_primary wcs_btn_sm wcs_dialog_ok">保存</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(mask);
  mask.querySelector('.wcs_dialog_cancel').addEventListener('click', function () {
    mask.classList.remove('is_open');
  });
  mask.addEventListener('click', function (e) {
    if (e.target === mask) mask.classList.remove('is_open');
  });
  return mask;
}

/* 生成表单控件 */
function wcs_crud_fieldHtml(f, value) {
  const v = value == null ? '' : value;
  let ctrl;
  if (f.type === 'textarea') {
    ctrl = '<textarea class="wcs_input" data-k="' + f.k + '">' + wcs_esc(v) + '</textarea>';
  } else if (f.type === 'select') {
    const opts = (f.options || []).map(function (o) {
      const sel = String(o.v) === String(v) ? ' selected' : '';
      return '<option value="' + wcs_esc(o.v) + '"' + sel + '>' + wcs_esc(o.t) + '</option>';
    }).join('');
    ctrl = '<select class="wcs_input" data-k="' + f.k + '">' + opts + '</select>';
  } else {
    ctrl = '<input class="wcs_input" data-k="' + f.k + '" type="' + (f.type || 'text') + '" value="' + wcs_esc(v) + '">';
  }
  return '<div class="wcs_form_group"><label class="wcs_label">' + wcs_esc(f.label) +
    (f.required ? ' *' : '') + '</label>' + ctrl + '</div>';
}

/* 绑定控制器 */
function wcs_crud(cfg) {
  const st = { page: 1, size: cfg.size || 8, kw: '', total: 0, list: [] };
  const elToolbar = document.querySelector('.wcs_toolbar');
  const elTable = document.querySelector('.wcs_table_wrap');
  const elPager = document.querySelector('.wcs_admin_pager');

  function listUrl() {
    let u = cfg.api + '?page=' + st.page + '&size=' + st.size;
    if (st.kw) u += '&kw=' + encodeURIComponent(st.kw);
    return u;
  }

  async function load() {
    const res = await wcs_admin_api(listUrl());
    if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '加载失败'); return; }
    st.list = res.data.list || [];
    st.total = res.data.total || 0;
    renderTable();
    renderPager();
  }

  function renderToolbar() {
    elToolbar.innerHTML =
      '<input class="wcs_input wcs_toolbar_search" placeholder="' + wcs_esc(cfg.searchTip || '输入关键词搜索') + '" value="' + wcs_esc(st.kw) + '">' +
      '<button type="button" class="wcs_btn wcs_btn_ghost wcs_btn_sm wcs_toolbar_search_btn">搜索</button>' +
      '<button type="button" class="wcs_btn wcs_btn_primary wcs_btn_sm wcs_toolbar_add_btn">新增</button>';
    const input = elToolbar.querySelector('.wcs_toolbar_search');
    const doSearch = function () {
      st.kw = input.value.trim();
      st.page = 1;
      load();
    };
    elToolbar.querySelector('.wcs_toolbar_search_btn').addEventListener('click', doSearch);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
    elToolbar.querySelector('.wcs_toolbar_add_btn').addEventListener('click', function () { openForm(null); });
  }

  function renderTable() {
    if (!st.list.length) {
      elTable.innerHTML = '<div class="wcs_empty">暂无数据</div>';
      return;
    }
    const head = cfg.columns.map(function (c) { return '<th>' + wcs_esc(c.t) + '</th>'; }).join('') + '<th>操作</th>';
    const body = st.list.map(function (row) {
      const tds = cfg.columns.map(function (c) {
        const html = c.render ? c.render(row) : wcs_esc(row[c.k]);
        return '<td>' + html + '</td>';
      }).join('');
      return '<tr data-row="' + row.id + '">' + tds +
        '<td class="wcs_td_ops">' +
          '<button type="button" class="wcs_link_btn wcs_row_edit">编辑</button>' +
          '<button type="button" class="wcs_link_btn is_danger wcs_row_del">删除</button>' +
        '</td></tr>';
    }).join('');
    elTable.innerHTML = '<table class="wcs_table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>';
    elTable.querySelectorAll('tr[data-row]').forEach(function (tr) {
      const id = Number(tr.getAttribute('data-row'));
      const row = st.list.find(function (r) { return Number(r.id) === id; });
      tr.querySelector('.wcs_row_edit').addEventListener('click', function () { openForm(row); });
      tr.querySelector('.wcs_row_del').addEventListener('click', function () { remove(row); });
    });
  }

  function renderPager() {
    const maxPage = Math.max(1, Math.ceil(st.total / st.size));
    elPager.innerHTML =
      '<span class="wcs_pager_info">共 ' + st.total + ' 条 · 第 ' + st.page + '/' + maxPage + ' 页</span>' +
      '<button type="button" class="wcs_pager_btn wcs_pager_prev">上一页</button>' +
      '<button type="button" class="wcs_pager_btn wcs_pager_next">下一页</button>';
    const prev = elPager.querySelector('.wcs_pager_prev');
    const next = elPager.querySelector('.wcs_pager_next');
    prev.disabled = st.page <= 1;
    next.disabled = st.page >= maxPage;
    prev.addEventListener('click', function () { if (st.page > 1) { st.page--; load(); } });
    next.addEventListener('click', function () { if (st.page < maxPage) { st.page++; load(); } });
  }

  /* 新增 / 编辑：同一个弹窗，按有无 id 决定 POST 或 PUT */
  async function openForm(row) {
    if (cfg.prepare) await cfg.prepare(cfg.fields);
    const mask = wcs_crud_dialog();
    const form = mask.querySelector('.wcs_admin_form');
    mask.querySelector('.wcs_admin_dialog_title').textContent = (row ? '编辑' : '新增') + cfg.name;
    form.innerHTML = cfg.fields.map(function (f) {
      return wcs_crud_fieldHtml(f, row ? row[f.k] : (f.def == null ? '' : f.def));
    }).join('');
    if (row) {
      cfg.fields.forEach(function (f) {
        if (!f.lockOnEdit) return;
        const ctrl = form.querySelector('[data-k="' + f.k + '"]');
        if (ctrl) ctrl.disabled = true;
      });
    }
    const okBtn = mask.querySelector('.wcs_dialog_ok');
    const fresh = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(fresh, okBtn);
    fresh.addEventListener('click', async function () {
      const payload = {};
      let invalid = '';
      cfg.fields.forEach(function (f) {
        const ctrl = form.querySelector('[data-k="' + f.k + '"]');
        const val = ctrl ? ctrl.value.trim() : '';
        payload[f.k] = val;
        if (f.required && !val) invalid = f.label + '不能为空';
      });
      if (invalid) { wcs_toast(invalid); return; }
      fresh.disabled = true;
      const res = row
        ? await wcs_admin_api(cfg.api + '/' + row.id, { method: 'PUT', body: payload })
        : await wcs_admin_api(cfg.api, { method: 'POST', body: payload });
      fresh.disabled = false;
      if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '保存失败'); return; }
      wcs_toast(res.msg || '保存成功');
      mask.classList.remove('is_open');
      if (!row) st.page = 1;
      load();
    });
    mask.classList.add('is_open');
  }

  async function remove(row) {
    if (!window.confirm('确定删除「' + (row[cfg.labelKey] || row.id) + '」吗？')) return;
    const res = await wcs_admin_api(cfg.api + '/' + row.id, { method: 'DELETE' });
    if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '删除失败'); return; }
    wcs_toast(res.msg || '删除成功');
    if (st.list.length === 1 && st.page > 1) st.page--;
    load();
  }

  renderToolbar();
  load();
}
