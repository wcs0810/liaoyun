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

  var WCS_REAL_FETCH = window.fetch.bind(window);
  var wcs_mockData = null;
  var wcs_mockLoading = null;
  var WCS_MOCK_URL = (function () {
    /* 兼容部署在子目录（如 /liaoyun/frontend/）的情况 */
    var scripts = document.getElementsByTagName('script');
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].getAttribute('src') || '';
      var m = src.match(/^(.*)js\/wcs-static-api\.js/);
      if (m) return m[1] + 'api-mock/wcs_data.json';
    }
    return 'api-mock/wcs_data.json';
  })();

  function wcs_loadMock() {
    if (wcs_mockData) return Promise.resolve(wcs_mockData);
    if (wcs_mockLoading) return wcs_mockLoading;
    wcs_mockLoading = WCS_REAL_FETCH(WCS_MOCK_URL)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { wcs_mockData = j || { categories: [], contents: [], cities: { list: [] } }; return wcs_mockData; })
      .catch(function () { wcs_mockData = { categories: [], contents: [], cities: { list: [] } }; return wcs_mockData; });
    return wcs_mockLoading;
  }

  function wcs_json(obj) {
    return new Response(JSON.stringify(obj), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  function wcs_ok(data) { return wcs_json({ code: 0, msg: 'ok', data: data }); }
  function wcs_fail(code, msg) { return wcs_json({ code: code, msg: msg, data: null }); }

  /* 中文双字词集合（与后端 cultureModel.wcs_terms 一致） */
  function wcs_terms(s) {
    var set = {};
    for (var i = 0; i < s.length - 1; i++) {
      var seg = s.slice(i, i + 2);
      if (/[\u4e00-\u9fa5]{2}/.test(seg)) set[seg] = 1;
    }
    return Object.keys(set);
  }

  function wcs_intro(r) { return { id: r.id, title: r.title, category_id: r.category_id, intro: r.intro, city_id: r.city_id }; }

  /* 返回模拟响应，命中不到就走真实接口 */
  function wcs_mockResponse(url) {
    return wcs_loadMock().then(function (D) {
      var parsed = new URL(url, location.href);
      var p = parsed.pathname.replace(/^.*\/api\//, '/api/');
      var q = parsed.searchParams;
      var items = D.contents || [];

      /* 分类 */
      if (p === '/api/category/list') return wcs_ok(D.categories || []);

      /* 内容列表（支持分类过滤 + 分页） */
      if (p === '/api/content/list') {
        var cat = parseInt(q.get('category'), 10) || 0;
        var page = parseInt(q.get('page'), 10) || 1;
        var size = parseInt(q.get('size'), 10) || 10;
        var arr = cat ? items.filter(function (x) { return Number(x.category_id) === cat; }) : items.slice();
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
        var A = items.filter(function (x) { return Number(x.id) === ia; })[0];
        var B = items.filter(function (x) { return Number(x.id) === ib; })[0];
        if (!A || !B) return wcs_fail(404, '条目不存在');
        var ta = wcs_terms((A.intro || '') + '。' + (A.detail || ''));
        var tb = wcs_terms((B.intro || '') + '。' + (B.detail || ''));
        var onlyA = [], onlyB = [], both = [];
        ta.forEach(function (t) { if (tb.indexOf(t) > -1) both.push(t); else onlyA.push(t); });
        tb.forEach(function (t) { if (ta.indexOf(t) === -1) onlyB.push(t); });
        var union = ta.length + tb.length - both.length;
        return wcs_ok({
          a: A, b: B,
          analysis: {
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
        var scored = items.filter(function (x) { return Number(x.id) !== rid; }).map(function (x) {
          var sc = Number(x.category_id) === Number(src.category_id) ? 50 : 0;
          var t = wcs_terms(x.intro || '');
          srcTerms.forEach(function (k) { if (t.indexOf(k) > -1) sc += 2; });
          return { row: wcs_intro(x), score: sc };
        }).sort(function (m, n) { return n.score - m.score; });
        return wcs_ok({ list: scored.slice(0, limit).map(function (s) { return s.row; }) });
      }

      return null;
    });
  }

  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    var method = ((init && init.method) || 'GET').toUpperCase();

    /* 非 /api/ 请求（图片、JSON 快照、字体等）直接放行 */
    if (url.indexOf('/api/') === -1) return WCS_REAL_FETCH(input, init);

    /* 写操作：先尝试真实后端（本地开发可正常登录 / 收藏），
       只有后端不存在（静态托管）时才返回友好提示 */
    if (method !== 'GET') {
      return WCS_REAL_FETCH(input, init).then(function (res) {
        if (res.ok) return res;
        return wcs_fail(503, '演示站为静态快照，登录 / 收藏 / 后台等写操作请在本地启动 Node 后端体验');
      }).catch(function () {
        return wcs_fail(503, '演示站为静态快照，登录 / 收藏 / 后台等写操作请在本地启动 Node 后端体验');
      });
    }

    return WCS_REAL_FETCH(input, init).then(function (res) {
      if (!res.ok) return wcs_mockResponse(url).then(function (m) { return m || res; });
      return res.json().then(function (json) {
        if (json && json.code === 0) {
          /* 真实后端可用，原样返回 */
          return wcs_json(json);
        }
        return wcs_mockResponse(url).then(function (m) { return m || wcs_json(json); });
      }).catch(function () {
        return wcs_mockResponse(url);
      });
    }).catch(function () {
      /* 后端未启动（Pages 环境）→ 全部走快照 */
      return wcs_mockResponse(url).then(function (m) {
        return m || wcs_fail(503, '静态演示数据未就绪');
      });
    });
  };
})();
