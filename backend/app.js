/**
 * 辽韵 · 辽宁文化互动体验应用 —— 后端服务入口
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 技术栈：Node.js + Express + MySQL（mysql2），RESTful + MVC，端口 8810
 * 统一响应：{ code, msg, data }
 *
 * 一个请求的完整链路（答辩时可照着讲）：
 *   1. 浏览器 fetch('/api/content/list?page=1&size=6')
 *   2. express.json() 解析请求体；cors() 允许跨域（仅课程演示用）
 *   3. wcs_adminPageGuard：只拦截 /admin/*.html 页面，未登录管理员 302 到后台登录页
 *   4. 命中路由前缀 /api/admin → routes/admin.js（先过 wcs_requireAdmin 鉴权）
 *      命中路由前缀 /api        → routes/index.js（读接口公开，部分写接口需 wcs_requireUser）
 *   5. controller 里做参数校验与归一化 → model 用参数化 SQL（? 占位）查 MySQL，防 SQL 注入
 *   6. 结果经 wcs_ok / wcs_fail 包装成 { code, msg, data } 返回
 *   7. 前端 wcs_api() 统一拿到 res.json()，code=0 才渲染页面
 * 分层职责：app.js 只负责装配；routes 负责路径映射；controllers 管校验与流程；models 只管 SQL。
 */
'use strict';

const path = require('path');
const express = require('express');
const cors = require('cors');
const apiRoutes = require('./routes/index');
const adminRoutes = require('./routes/admin');
const { wcs_adminPageGuard } = require('./middlewares/auth');
const { wcs_fail } = require('./utils/response');

const PORT = 8810;
const app = express();

/* 跨域（仅课程作业使用）+ JSON 解析 */
app.use(cors());
app.use(express.json({ limit: '5mb' }));

/* 静态资源目录：frontend/ */
const WCS_STATIC = path.join(__dirname, '..', 'frontend');

/* 后台页面服务端拦截：未登录直接 302 到后台登录页（先于静态资源） */
app.use(wcs_adminPageGuard);

/* 站点根路径：直接进入互动体验主应用（premium.html，即图中页面） */
app.get('/', (req, res) => {
  res.redirect(302, '/premium.html');
});

/* 接口路由 */
app.use('/api/admin', adminRoutes);
app.use('/api', apiRoutes);

/* 未匹配到的接口统一 404 */
app.use('/api', (req, res) => {
  res.status(404).json(wcs_fail(404, '接口不存在'));
});

/* 静态资源托管 */
app.use(express.static(WCS_STATIC, {
  setHeaders(res, filePath) {
    if (/\.(html|js|css|webmanifest)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
}));

/* 全局错误处理：统一 JSON 响应 */
app.use((err, req, res, next) => {
  console.error('[server error]', err && err.message);
  res.status(500).json(wcs_fail(500, '服务器内部错误'));
});

app.listen(PORT, () => {
  console.log('辽韵后端服务已启动：http://127.0.0.1:' + PORT);
  console.log('互动主应用（根路径）：http://127.0.0.1:' + PORT + '/');
  console.log('前台首页：http://127.0.0.1:' + PORT + '/index.html');
  console.log('后台管理：http://127.0.0.1:' + PORT + '/admin/login.html');
});
