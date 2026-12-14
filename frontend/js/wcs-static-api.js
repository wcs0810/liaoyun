/**
 * 静态演示兜底（GitHub Pages 专用）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-13｜大模型：DeepSeek-V4.1-Flash
 *
 * 作用：GitHub Pages 只能托管静态文件，没有 Node 后端与 MySQL。
 *      本脚本包装 window.fetch：对 GET /api/* 先照常请求真实后端，
 *      一旦请求失败（404 / 网络错误 / code 非 0），自动改用随仓库发布的快照
 *      api-mock/wcs_data.json 在浏览器端计算并返回同样的 JSON 结构。
 *      本地启动后端时真实接口可用，本脚本透明放行，不影响正常开发。
 */
(function () {
  'use strict';

  // 先保存原始 fetch，后面用同名函数覆盖 window.fetch，内部再回调它请求真实后端，
  // 否则会自己调用自己造成无限递归
  var WCS_REAL_FETCH = window.fetch.bind(window);
  // wcs_mockData 是解析好的快照数据（成功后缓存，供所有接口复用）
  // wcs_mockLoading 是"正在下载快照"的 Promise，用于并发请求时共享同一次下载
  var wcs_mockData = null;
  var wcs_mockLoading = null;
  // 计算快照文件路径：从当前脚本标签的 src 里截出前缀，拼上 api-mock/wcs_data.json
  // 这样部署在子目录（如 /liaoyun/frontend/）时也能找对位置，而不是写死绝对路径
  var WCS_MOCK_URL = (function () {
    /* 兼容部署在子目录（如 /liaoyun/frontend/）的情况 */
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      // 用正则取出 "js/wcs-static-api.js" 之前的部分作为相对前缀
      var src = scripts[i].getAttribute('src') || '';
      var m = src.match(/^(.*)js\/wcs-static-api\.js/);
      if (m) return m[1] + 'api-mock/wcs_data.json';
    }
    // 没找到本脚本标签时退回相对路径，适用于脚本与页面同级的常规部署
    return 'api-mock/wcs_data.json';
  })();

  // 加载并缓存快照：已加载完直接返回缓存；正在加载则复用同一个 Promise，
  // 保证页面并发请求时只下载一次快照，不会重复解析
  function wcs_loadMock() {
    if (wcs_mockData) return Promise.resolve(wcs_mockData);
    if (wcs_mockLoading) return wcs_mockLoading;
    wcs_mockLoading = WCS_REAL_FETCH(WCS_MOCK_URL)
      .then(function (r) { return r.ok ? r.json() : null; })
      // 文件不存在或内容为空时给一份空骨架，后续逻辑按"没有数据"处理而不是抛错
      .then(function (j) { wcs_mockData = j || { categories: [], contents: [], cities: { list: [] } }; return wcs_mockData; })
      .catch(function () { wcs_mockData = { categories: [], contents: [], cities: { list: [] } }; return wcs_mockData; });
    return wcs_mockLoading;
  }

  // 造一个真正的 Response 对象，让业务代码里的 res.json() 能照常解析出 JSON
  function wcs_json(obj) {
    return new Response(JSON.stringify(obj), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  // 成功响应：与后端约定一致，固定 code=0 表示成功
  function wcs_ok(data) { return wcs_json({ code: 0, msg: 'ok', data: data }); }
  // 失败响应：code 与 msg 由调用处决定（404 内容不存在、503 写操作不支持等）
  function wcs_fail(code, msg) { return wcs_json({ code: code, msg: msg, data: null }); }

  /* 中文双字词集合（与后端 cultureModel.wcs_terms 一致） */
  // 把长文本按"每两个字"切成片段，用对象当集合去重，作为文本相似度的最简特征
  // 只用纯汉字片段（正则约束），标点、英文、空白会被过滤，避免干扰对比结果
  function wcs_terms(s) {
    var set = {};
    for (var i = 0; i < s.length - 1; i++) {
      var seg = s.slice(i, i + 2);
      if (/[\u4e00-\u9fa5]{2}/.test(seg)) set[seg] = 1;
    }
    return Object.keys(set);
  }

  // 把内容行裁成列表/下拉只需要的那几个字段，不把正文 detail 一起返回
  function wcs_intro(r) { return { id: r.id, title: r.title, category_id: r.category_id, intro: r.intro, city_id: r.city_id }; }

  /* 返回模拟响应，命中不到就走真实接口 */
  // 核心：在浏览器里用快照数据把真实后端的 REST 接口重算一遍
  // 返回 Promise<Response|null>，null 表示这个路径 mock 不认识，由调用方决定后续处理
  function wcs_mockResponse(url) {
    return wcs_loadMock().then(function (D) {
      // 借助 URL 解析出 pathname 与查询参数，相对路径/绝对路径都能正确处理
      var parsed = new URL(url, location.href);
      // 部署在子目录时 pathname 会带前缀，这里统一裁成 /api/xxx 再比对
      var p = parsed.pathname.replace(/^.*\/api\//, '/api/');
      var q = parsed.searchParams;
      var items = D.contents || [];

      /* 分类 */
      if (p === '/api/category/list') return wcs_ok(D.categories || []);

      /* 内容列表（支持分类过滤 + 分页） */
      if (p === '/api/content/list') {
        // parseInt 拿不到数字时用 || 给默认值（0/1/10），避免 NaN 参与后面的算术
        var cat = parseInt(q.get('category'), 10) || 0;
        var page = parseInt(q.get('page'), 10) || 1;
        var size = parseInt(q.get('size'), 10) || 10;
        // cat 为 0 表示"全部"，此时直接复制整份数组，否则按分类 id 过滤
        var arr = cat ? items.filter(function (x) { return Number(x.category_id) === cat; }) : items.slice();
        // 分页偏移量：(页码-1) * 每页条数，和真实后端 SQL 的 LIMIT size OFFSET offset 完全一致
        var start = (page - 1) * size;
        return wcs_ok({ list: arr.slice(start, start + size), total: arr.length, page: page, size: size });
      }

      /* 内容详情 */
      if (p === '/api/content/detail') {
        var did = parseInt(q.get('id'), 10) || 0;
        var one = items.filter(function (x) { return Number(x.id) === did; })[0];
        return one ? wcs_ok(one) : wcs_fail(404, '内容不存在');
      }

      /* 关键词搜索 */
      if (p === '/api/content/search') {
        var kw = (q.get('kw') || '').trim();
        var sp = parseInt(q.get('page'), 10) || 1;
        var ss = parseInt(q.get('size'), 10) || 10;
        // 标题、简介、正文拼成一个大字符串做 indexOf 判断，等价于后端的多字段 LIKE 模糊匹配
        var hit = kw ? items.filter(function (x) {
          return (x.title + ' ' + (x.intro || '') + ' ' + (x.detail || '')).indexOf(kw) > -1;
        }) : items.slice();
        var s2 = (sp - 1) * ss;
        return wcs_ok({ list: hit.slice(s2, s2 + ss), total: hit.length, page: sp, size: ss, kw: kw });
      }

      /* 文化地图：城市统计 */
      if (p === '/api/culture/cities') {
        var cs = (D.cities && D.cities.list) || [];
        return wcs_ok({
          list: cs,
          withContent: cs.filter(function (c) { return c.count > 0; }).length,
          total: cs.reduce(function (s, c) { return s + c.count; }, 0)
        });
      }

      /* 文化地图：某市内容 */
      if (/^\/api\/culture\/city\/[^/]+$/.test(p)) {
        var cid = p.split('/').pop();
        var city = ((D.cities && D.cities.list) || []).filter(function (c) { return c.id === cid; })[0];
        if (!city) return wcs_fail(400, '未知城市：' + cid);
        return wcs_ok({ city: city, list: items.filter(function (x) { return x.city_id === cid; }) });
      }

      /* 文化对比：下拉选项 */
      if (p === '/api/culture/all') return wcs_ok({ list: items.map(wcs_intro) });

      /* 文化对比：两条目分析 */
      if (p === '/api/culture/compare') {
        var ia = parseInt(q.get('a'), 10) || 0;
        var ib = parseInt(q.get('b'), 10) || 0;
        // 分别按 id 找出两个条目，缺任意一个都返回 404，避免前端拿到半个结果
        var A = items.filter(function (x) { return Number(x.id) === ia; })[0];
        var B = items.filter(function (x) { return Number(x.id) === ib; })[0];
        if (!A || !B) return wcs_fail(404, '条目不存在');
        // 简介与正文拼起来再切双字词，作为两条目的文本特征
        var ta = wcs_terms((A.intro || '') + '。' + (A.detail || ''));
        var tb = wcs_terms((B.intro || '') + '。' + (B.detail || ''));
        // onlyA / onlyB 分别存放只在某一方出现的词，both 存放双方共有的词，供前端做差异高亮
        var onlyA = [], onlyB = [], both = [];
        ta.forEach(function (t) { if (tb.indexOf(t) > -1) both.push(t); else onlyA.push(t); });
        tb.forEach(function (t) { if (ta.indexOf(t) === -1) onlyB.push(t); });
        // 并集词数 = A 词数 + B 词数 - 交集词数，避免共有词被算两次
        var union = ta.length + tb.length - both.length;
        return wcs_ok({
          a: A, b: B,
          analysis: {
            // Jaccard 相似度 = 交集 / 并集，转成百分比；并集为 0（都是空文本）时按 0 处理，防止除零
            similarity: union ? Math.round(both.length / union * 100) : 0,
            intersection: both, onlyA: onlyA, onlyB: onlyB,
            countA: ta.length, countB: tb.length
          }
        });
      }

      /* 相关推荐 */
      if (/^\/api\/culture\/related\/\d+$/.test(p)) {
        var rid = parseInt(p.split('/').pop(), 10) || 0;
        var limit = parseInt(q.get('limit'), 10) || 4;
        var src = items.filter(function (x) { return Number(x.id) === rid; })[0];
        if (!src) return wcs_fail(400, '条目不存在');
        var srcTerms = wcs_terms(src.intro || '');
        // 打分规则：同分类给 50 分基础权重，再加上与源条目共有的双字词（每个 +2 分），
        // 这样"同分类优先、文本越像越靠前"，最后按分数降序取前 limit 条
        var scored = items.filter(function (x) { return Number(x.id) !== rid; }).map(function (x) {
          var sc = Number(x.category_id) === Number(src.category_id) ? 50 : 0;
          var t = wcs_terms(x.intro || '');
          srcTerms.forEach(function (k) { if (t.indexOf(k) > -1) sc += 2; });
          return { row: wcs_intro(x), score: sc };
        }).sort(function (m, n) { return n.score - m.score; });
        // 只回传精简字段，不把正文 detail 一起带给相关推荐列表
        return wcs_ok({ list: scored.slice(0, limit).map(function (s) { return s.row; }) });
      }

      // 没匹配到任何已知接口，返回 null 让上层决定用真实响应还是报错
      return null;
    });
  }

  // 覆盖 window.fetch：拦截 /api/ 请求，真实后端不可用时自动改用快照数据
  // 页面里所有 wcs_api 调用都会经过这里，业务代码完全不用感知"有没有后端"
  window.fetch = function (input, init) {
    // input 可能是字符串，也可能是 Request 对象，统一取出 URL 字符串再判断
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = ((init && init.method) || 'GET').toUpperCase();

    /* 非 /api/ 请求（图片、JSON 快照、字体等）直接放行 */
    if (url.indexOf('/api/') === -1) return WCS_REAL_FETCH(input, init);

    /* 写操作：先尝试真实后端（本地开发可正常登录 / 收藏），
       只有后端不存在（静态托管）时才返回友好提示 */
    // 写操作不降级到快照：静态站点无法真正落库，直接给出明确提示比假装成功更诚实
    if (method !== 'GET') {
      return WCS_REAL_FETCH(input, init).then(function (res) {
        if (res.ok) return res;
        return wcs_fail(503, '演示站为静态快照，登录 / 收藏 / 后台等写操作请在本地启动 Node 后端体验');
      }).catch(function () {
        return wcs_fail(503, '演示站为静态快照，登录 / 收藏 / 后台等写操作请在本地启动 Node 后端体验');
      });
    }

    return WCS_REAL_FETCH(input, init).then(function (res) {
      // 后端返回 404 等非 2xx：优先用快照重算，快照也认不出这个接口才交回原始响应
      if (!res.ok) return wcs_mockResponse(url).then(function (m) { return m || res; });
      return res.json().then(function (json) {
        if (json && json.code === 0) {
          /* 真实后端可用，原样返回 */
          // 注意要重新包装成 Response，因为上面的 res.json() 已经把响应体读掉了
          return wcs_json(json);
        }
        // code 非 0 视为后端业务错误（如数据不存在），同样尝试用快照兜底
        return wcs_mockResponse(url).then(function (m) { return m || wcs_json(json); });
      }).catch(function () {
        // 响应不是合法 JSON（比如静态服务器返回了 HTML 404 页），直接走快照
        return wcs_mockResponse(url);
      });
    }).catch(function () {
      /* 后端未启动（Pages 环境）→ 全部走快照 */
      // 连快照都取不到时给 503，让页面显示"静态演示数据未就绪"而不是静默失败
      return wcs_mockResponse(url).then(function (m) {
        return m || wcs_fail(503, '静态演示数据未就绪');
      });
    });
  };
})();
