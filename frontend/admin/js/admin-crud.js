/* 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash */
/* 通用 CRUD 控制器：搜索 + 分页 + 新增/编辑弹窗 + 删除确认（函数统一 wcs_crud_ 前缀） */

/* 弹窗单例 */
// 新增/编辑共用一个弹窗：页面里已有 .wcs_admin_mask 就直接返回，没有才创建并挂到 body
// 这样反复打开弹窗不会产生多个遮罩叠加，事件也只绑定一次
function wcs_crud_dialog() {
  let mask = document.querySelector('.wcs_admin_mask');
  if (mask) return mask;
  mask = document.createElement('div');
  mask.className = 'wcs_admin_mask';
  // 弹窗结构固定：标题 + 表单（内容由字段配置动态生成） + 取消/保存按钮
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
  // 取消按钮只是移除 is_open 类，弹窗元素本身保留复用
  mask.querySelector('.wcs_dialog_cancel').addEventListener('click', function () {
    mask.classList.remove('is_open');
  });
  // 点击遮罩空白处也关闭：只有 e.target 就是遮罩本身时才算点在空白处，
  // 点在弹窗内部时 target 是子元素，不会误关
  mask.addEventListener('click', function (e) {
    if (e.target === mask) mask.classList.remove('is_open');
  });
  return mask;
}

/* 生成表单控件 */
// 根据字段配置 f 生成一行表单：f.type 决定用 textarea / select / 普通 input
// value 是当前值（新增时取字段默认值 def，编辑时取该行数据）
// 每个控件都带 data-k="字段名"，后面统一按这个属性读取/回填值
function wcs_crud_fieldHtml(f, value) {
  const v = value == null ? '' : value;
  let ctrl;
  if (f.type === 'textarea') {
    ctrl = '<textarea class="wcs_input" data-k="' + f.k + '">' + wcs_esc(v) + '</textarea>';
  } else if (f.type === 'select') {
    // 下拉选项来自字段配置的 options（如分类列表），被选中的项加 selected
    // 两侧都转成字符串比较，避免后端返回数字 id 与 option 的字符串 value 对不上
    const opts = (f.options || []).map(function (o) {
      const sel = String(o.v) === String(v) ? ' selected' : '';
      return '<option value="' + wcs_esc(o.v) + '"' + sel + '>' + wcs_esc(o.t) + '</option>';
    }).join('');
    ctrl = '<select class="wcs_input" data-k="' + f.k + '">' + opts + '</select>';
  } else if (f.type === 'image') {
    // 图片字段：隐藏输入框存最终路径（表单提交时按 data-k 读取），旁边是选图按钮 + 预览图
    // 编辑时数据库里存的是 images/img_001.jpg 这种相对路径，而后台页面在 /admin/ 下，
    // 直接当 src 会解析成 /admin/images/... 找不到图，所以要补 "../" 前缀
    const src = v ? (String(v).indexOf('http') === 0 ? v : '../' + v) : '';
    ctrl =
      '<div class="wcs_img_pick">' +
        '<input type="hidden" data-k="' + f.k + '" value="' + wcs_esc(v) + '">' +
        '<label class="wcs_btn wcs_btn_ghost wcs_btn_sm" style="display:inline-block;cursor:pointer">' +
          '选择图片<input type="file" accept="image/png,image/jpeg,image/gif,image/webp" class="wcs_img_file" style="display:none">' +
        '</label>' +
        '<img class="wcs_img_prev" alt="封面预览" src="' + wcs_esc(src) + '"' +
          ' style="width:132px;height:88px;object-fit:cover;border-radius:8px;margin-top:10px;border:1px solid rgba(255,255,255,.12);' +
          (src ? '' : 'display:none;') + '">' +
        '<div class="wcs_img_tip" style="margin-top:6px;font-size:12px;opacity:.55">支持 jpg / png / gif / webp，不超过 4MB；不选则沿用原图</div>' +
      '</div>';
  } else {
    // 其余类型（text/number/password）都用 input，type 缺省为 text
    ctrl = '<input class="wcs_input" data-k="' + f.k + '" type="' + (f.type || 'text') + '" value="' + wcs_esc(v) + '">';
  }
  // 标题后加星号标识必填，具体校验在保存时统做
  return '<div class="wcs_form_group"><label class="wcs_label">' + wcs_esc(f.label) +
    (f.required ? ' *' : '') + '</label>' + ctrl + '</div>';
}

/* 绑定控制器 */
// 通用 CRUD 控制器：内容/分类/用户三个管理页都调用它，只是传入的配置不同
// cfg 包含：name（模块名，用于弹窗标题与提示）、api（接口前缀）、labelKey（删除确认显示哪个字段）、
//          searchTip（搜索框占位提示）、prepare（弹窗打开前的异步钩子，可选）、
//          columns（表格列配置）、fields（表单字段配置）
function wcs_crud(cfg) {
  // st 是列表的运行时状态：当前页码、每页条数、搜索词、总条数、当前页数据
  const st = { page: 1, size: cfg.size || 8, kw: '', total: 0, list: [] };
  // 三个固定容器：工具栏（搜索/新增）、表格区、分页条
  const elToolbar = document.querySelector('.wcs_toolbar');
  const elTable = document.querySelector('.wcs_table_wrap');
  const elPager = document.querySelector('.wcs_admin_pager');

  // 拼列表请求地址：带上分页参数，有关键词时追加 kw（必须转义中文与特殊字符）
  function listUrl() {
    let u = cfg.api + '?page=' + st.page + '&size=' + st.size;
    if (st.kw) u += '&kw=' + encodeURIComponent(st.kw);
    return u;
  }

  // 拉取当前页数据：成功后写回状态，再重画表格和分页
  async function load() {
    const res = await wcs_admin_api(listUrl());
    if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '加载失败'); return; }
    st.list = res.data.list || [];
    st.total = res.data.total || 0;
    renderTable();
    renderPager();
  }

  function renderToolbar() {
    // 工具栏三件套：搜索框（保留上次关键词）、搜索按钮、新增按钮
    elToolbar.innerHTML =
      '<input class="wcs_input wcs_toolbar_search" placeholder="' + wcs_esc(cfg.searchTip || '输入关键词搜索') + '" value="' + wcs_esc(st.kw) + '">' +
      '<button type="button" class="wcs_btn wcs_btn_ghost wcs_btn_sm wcs_toolbar_search_btn">搜索</button>' +
      '<button type="button" class="wcs_btn wcs_btn_primary wcs_btn_sm wcs_toolbar_add_btn">新增</button>';
    const input = elToolbar.querySelector('.wcs_toolbar_search');
    // 搜索与回车共用同一个处理函数：更新关键词并把页码重置回第 1 页，否则可能停在不存在的页码
    const doSearch = function () {
      st.kw = input.value.trim();
      st.page = 1;
      load();
    };
    elToolbar.querySelector('.wcs_toolbar_search_btn').addEventListener('click', doSearch);
    // 输入框里按回车也触发搜索，并阻止默认行为（避免触发表单提交或刷新）
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(); } });
    // 新增：传 null 表示当前没有数据行，弹窗按"新增"模式渲染空白表单
    elToolbar.querySelector('.wcs_toolbar_add_btn').addEventListener('click', function () { openForm(null); });
  }

  // 渲染表格：表头由 columns 生成，末尾固定追加一列"操作"
  function renderTable() {
    if (!st.list.length) {
      elTable.innerHTML = '<div class="wcs_empty">暂无数据</div>';
      return;
    }
    const head = cfg.columns.map(function (c) { return '<th>' + wcs_esc(c.t) + '</th>'; }).join('') + '<th>操作</th>';
    const body = st.list.map(function (row) {
      const tds = cfg.columns.map(function (c) {
        // 列配置里给了 render 就用自定义渲染（已自行处理转义），否则直接转义显示字段原值
        const html = c.render ? c.render(row) : wcs_esc(row[c.k]);
        return '<td>' + html + '</td>';
      }).join('');
      // data-row 存主键 id，点击"编辑/删除"时据此从 st.list 找回整行数据
      return '<tr data-row="' + row.id + '">' + tds +
        '<td class="wcs_td_ops">' +
          '<button type="button" class="wcs_link_btn wcs_row_edit">编辑</button>' +
          '<button type="button" class="wcs_link_btn is_danger wcs_row_del">删除</button>' +
        '</td></tr>';
    }).join('');
    elTable.innerHTML = '<table class="wcs_table"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>';
    // 表格是整块写入的，必须重新绑定每行的操作按钮；用 Number 比较避免 id 类型不一致
    elTable.querySelectorAll('tr[data-row]').forEach(function (tr) {
      const id = Number(tr.getAttribute('data-row'));
      const row = st.list.find(function (r) { return Number(r.id) === id; });
      tr.querySelector('.wcs_row_edit').addEventListener('click', function () { openForm(row); });
      tr.querySelector('.wcs_row_del').addEventListener('click', function () { remove(row); });
    });
  }

  // 渲染分页条：最大页 = 向上取整(总条数 / 每页条数)，至少 1 页
  function renderPager() {
    const maxPage = Math.max(1, Math.ceil(st.total / st.size));
    elPager.innerHTML =
      '<span class="wcs_pager_info">共 ' + st.total + ' 条 · 第 ' + st.page + '/' + maxPage + ' 页</span>' +
      '<button type="button" class="wcs_pager_btn wcs_pager_prev">上一页</button>' +
      '<button type="button" class="wcs_pager_btn wcs_pager_next">下一页</button>';
    const prev = elPager.querySelector('.wcs_pager_prev');
    const next = elPager.querySelector('.wcs_pager_next');
    // 首页禁用"上一页"、末页禁用"下一页"，防止越界请求
    prev.disabled = st.page <= 1;
    next.disabled = st.page >= maxPage;
    prev.addEventListener('click', function () { if (st.page > 1) { st.page--; load(); } });
    next.addEventListener('click', function () { if (st.page < maxPage) { st.page++; load(); } });
  }

  /* 新增 / 编辑：同一个弹窗，按有无 id 决定 POST 或 PUT */
  // row 为 null 表示新增，否则表示编辑这一行；编辑时会用行数据回填各字段
  async function openForm(row) {
    // prepare 钩子：如内容管理页需要先把分类下拉选项准备好
    if (cfg.prepare) await cfg.prepare(cfg.fields);
    const mask = wcs_crud_dialog();
    const form = mask.querySelector('.wcs_admin_form');
    // 标题按模式显示"新增内容"或"编辑内容"
    mask.querySelector('.wcs_admin_dialog_title').textContent = (row ? '编辑' : '新增') + cfg.name;
    // 逐个字段生成控件：编辑取当前行的值，新增取字段默认值 def（没配则为空串）
    form.innerHTML = cfg.fields.map(function (f) {
      return wcs_crud_fieldHtml(f, row ? row[f.k] : (f.def == null ? '' : f.def));
    }).join('');
    // 图片字段：选中文件后先本地预览，再立即上传拿回服务端路径写进隐藏输入框
    // 这样保存时交给接口的仍然是一个字符串路径，后端不需要改成 multipart 上传
    cfg.fields.forEach(function (f) {
      if (f.type !== 'image') return;
      const hidden = form.querySelector('[data-k="' + f.k + '"]');
      if (!hidden) return;
      const wrap = hidden.parentNode;
      const fileInput = wrap.querySelector('.wcs_img_file');
      const prev = wrap.querySelector('.wcs_img_prev');
      fileInput.addEventListener('change', function () {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (file.size > 4 * 1024 * 1024) { wcs_toast('图片不能超过 4MB'); fileInput.value = ''; return; }
        const reader = new FileReader();
        reader.onload = async function () {
          // 先本地显示，用户能立刻看到选中哪张图（真正地址等上传成功后再写入）
          prev.src = reader.result;
          prev.style.display = '';
          form.dataset.uploading = '1';
          const res = await wcs_admin_api('/api/admin/upload', { method: 'POST', body: { data: reader.result } });
          delete form.dataset.uploading;
          if (!res || res.code !== 0) {
            wcs_toast((res && res.msg) || '图片上传失败');
            hidden.value = '';
            prev.style.display = 'none';
            return;
          }
          hidden.value = res.data.url;
          wcs_toast('图片上传成功');
        };
        reader.readAsDataURL(file);
      });
    });
    if (row) {
      // 编辑模式下锁住不允许改的字段（如用户名），避免改出重复数据
      cfg.fields.forEach(function (f) {
        if (!f.lockOnEdit) return;
        const ctrl = form.querySelector('[data-k="' + f.k + '"]');
        if (ctrl) ctrl.disabled = true;
      });
    }
    const okBtn = mask.querySelector('.wcs_dialog_ok');
    // 用克隆替换保存按钮，目的是丢掉上一次打开弹窗时绑定的点击事件，
    // 否则连续编辑多条会叠加多个提交回调，导致一次点击发多次请求
    const fresh = okBtn.cloneNode(true);
    okBtn.parentNode.replaceChild(fresh, okBtn);
    fresh.addEventListener('click', async function () {
      // 图片还在上传时禁止提交，否则会把空路径存进数据库
      if (form.dataset.uploading === '1') { wcs_toast('图片还在上传，请稍候'); return; }
      // 收集表单值：遍历字段配置按 data-k 取值，同时顺带做必填校验
      const payload = {};
      let invalid = '';
      cfg.fields.forEach(function (f) {
        const ctrl = form.querySelector('[data-k="' + f.k + '"]');
        const val = ctrl ? ctrl.value.trim() : '';
        payload[f.k] = val;
        if (f.required && !val) invalid = f.label + '不能为空';
      });
      if (invalid) { wcs_toast(invalid); return; }
      // 提交期间禁用保存按钮，避免重复点击造成重复新增
      fresh.disabled = true;
      const res = row
        ? await wcs_admin_api(cfg.api + '/' + row.id, { method: 'PUT', body: payload })
        : await wcs_admin_api(cfg.api, { method: 'POST', body: payload });
      fresh.disabled = false;
      if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '保存失败'); return; }
      wcs_toast(res.msg || '保存成功');
      mask.classList.remove('is_open');
      // 新增后回到第 1 页，保证刚添加的数据（通常排在最前）能立刻看到
      if (!row) st.page = 1;
      load();
    });
    // 加 is_open 类显示弹窗（显示动画由 CSS 控制）
    mask.classList.add('is_open');
  }

  // 删除一行：先让用户确认，再调用 DELETE 接口，成功后刷新列表
  async function remove(row) {
    // 确认框里显示该行的名称（labelKey 字段），取不到就退回显示 id
    if (!window.confirm('确定删除「' + (row[cfg.labelKey] || row.id) + '」吗？')) return;
    const res = await wcs_admin_api(cfg.api + '/' + row.id, { method: 'DELETE' });
    if (!res || res.code !== 0) { wcs_toast((res && res.msg) || '删除失败'); return; }
    wcs_toast(res.msg || '删除成功');
    // 删掉的是当前页最后一条且不是第 1 页时，页码回退一页，避免停在空页上
    if (st.list.length === 1 && st.page > 1) st.page--;
    load();
  }

  // 控制器启动：先画工具栏，再加载第一页数据
  renderToolbar();
  load();
}
