/**
 * 前台接口路由（/api/*）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 *
 * 设计说明（答辩要点）：
 * 1. 只做“路径 → 控制器函数”的映射，不写业务逻辑；业务逻辑在 controllers，SQL 在 models。
 * 2. 整条链路：浏览器 fetch → app.js（cors / json 解析）→ 本路由 → 鉴权中间件 → controller → model → MySQL。
 * 3. 所有接口统一返回 { code, msg, data }，code=0 表示成功，非 0 为业务错误码。
 * 4. 读接口（分类 / 内容 / 文化地图）对游客开放；写接口（登出、个人信息、AI 对话）需登录令牌。
 *
 * 前台接口共 14 个：
 *   GET  /api/category/list          分类列表
 *   GET  /api/content/list           内容分页列表（可按分类过滤）
 *   GET  /api/content/detail         内容详情
 *   GET  /api/content/search         关键词搜索
 *   POST /api/user/register          注册
 *   POST /api/user/login             登录
 *   POST /api/user/logout            登出（需登录）
 *   GET  /api/user/info              当前登录用户信息（需登录）
 *   POST /api/ai/chat                AI 文化助手问答（需登录）
 *   GET  /api/culture/cities         十四市 + 每市文化遗产数量
 *   GET  /api/culture/city/:cityId   某个城市的完整内容
 *   GET  /api/culture/all            精简条目列表（对比页下拉框用）
 *   GET  /api/culture/compare        两个条目的差异分析
 *   GET  /api/culture/related/:id    相关条目推荐
 */
'use strict';

const express = require('express');
const categoryController = require('../controllers/categoryController');
const contentController = require('../controllers/contentController');
const userController = require('../controllers/userController');
const aiController = require('../controllers/aiController');
const cultureController = require('../controllers/cultureController');
const { wcs_requireUser } = require('../middlewares/auth');

const router = express.Router();

/* ============ 分类 ============ */

/* GET /api/category/list —— 前台全部分类
   入参：无
   返回：data = [{ id, name, code, sort }]，按 sort 升序
   用途：首页分类选项卡、列表页分类筛选按钮 */
router.get('/category/list', categoryController.wcs_list);

/* ============ 内容 ============ */

/* GET /api/content/list —— 内容分页列表
   入参：page（页码，默认 1）、size（每页条数，默认 8，上限 50）、category（分类 id，0 或省略表示全部）
   返回：data = { list, total, page, size }
   实现：controller 归一化分页参数 → model 用 LIMIT ? OFFSET ? 取当页 + 另查一次 COUNT(*) 得总数 */
router.get('/content/list', contentController.wcs_list);

/* GET /api/content/detail?id=1 —— 内容详情
   入参：id（内容主键）
   返回：data = 单条内容（含 detail 正文、image 图片、category_id）
   异常：找不到返回 code=404 */
router.get('/content/detail', contentController.wcs_detail);

/* GET /api/content/search?kw=剪纸&page=1&size=8 —— 关键词搜索
   入参：kw（关键词）、page、size
   返回：data = { list, total, page, size }
   实现：SQL 里用 LIKE '%kw%' 同时匹配标题与简介；kw 为空时直接返回空列表，不查库 */
router.get('/content/search', contentController.wcs_search);

/* ============ 用户 ============ */

/* POST /api/user/register —— 注册
   入参（JSON）：username（3-16 位字母数字下划线）、password（≥6 位）、nickname（可选）
   返回：data = { token, user }
   要点：新用户角色由后端强制为 user，前端传 role 无效，防止越权注册管理员 */
router.post('/user/register', userController.wcs_register);

/* POST /api/user/login —— 登录
   入参（JSON）：username、password
   返回：data = { token, user }，token 需放在后续请求的 Authorization: Bearer 头里
   要点：密码用 scrypt 加盐哈希比对；角色以数据库 wcs_role 为准；管理员额外下发 HttpOnly Cookie 供后台页面拦截使用 */
router.post('/user/login', userController.wcs_login);

/* POST /api/user/logout —— 登出（需登录）
   要点：从服务端令牌表删除 token 并清除后台 Cookie，客户端清 localStorage */
router.post('/user/logout', wcs_requireUser, userController.wcs_logout);

/* GET /api/user/info —— 当前登录用户信息（需登录）
   返回：data = { id, username, nickname, role, ... }
   用途：个人中心渲染、前端判断是否显示后台入口 */
router.get('/user/info', wcs_requireUser, userController.wcs_info);

/* ============ AI 文化助手 ============ */

/* POST /api/ai/chat —— AI 问答（需登录）
   入参（JSON）：question（问题文本）
   返回：data = { answer, source }，source 标识答案来源：siliconflow / dashscope / local
   实现：三级降级——先调 SiliconFlow（OpenAI 兼容 /v1/chat/completions），失败再调 DashScope，都失败用本地知识库兜底，
        保证没有外网或额度用尽时功能依然可演示 */
router.post('/ai/chat', wcs_requireUser, aiController.wcs_chat);

/* ============ 文化地图 + 文化对比 ============ */

/* GET /api/culture/cities —— 辽宁十四市 + 地图坐标 + 每市文化遗产数量
   返回：data = { list: [{ id, name, x, y, count }], withContent, total }
   实现：城市坐标是后端常量表 WCS_CITY_COORDS，数量由內容表的标题/简介/正文按关键词归属后统计 */
router.get('/culture/cities', cultureController.wcs_cities);

/* GET /api/culture/city/:cityId —— 某个城市的完整内容
   入参：路径参数 cityId（如 shenyang）；可选查询无
   返回：data = { city: { id, name, x, y }, list: [完整内容，含 detail 与 image] }
   异常：城市 id 不在常量表里返回 code=400 */
router.get('/culture/city/:cityId', cultureController.wcs_cityContents);

/* GET /api/culture/all —— 精简条目列表
   返回：data = { list: [{ id, title, category_id }] }
   用途：对比页两个下拉框的选项来源，不返回正文以减小响应体积 */
router.get('/culture/all', cultureController.wcs_all);

/* GET /api/culture/compare?a=1&b=9 —— 两个条目的差异分析
   入参：a、b（两个内容 id，且不能相同）
   返回：data = { a, b, analysis: { similarity, intersection, onlyA, onlyB, countA, countB } }
   实现：取两条内容的简介+正文，切中文双字词集合，做交集/并集计算相似度百分比（Jaccard），
        两边独有的词分别返回，前端据此做红色高亮 */
router.get('/culture/compare', cultureController.wcs_compare);

/* GET /api/culture/related/:id?limit=4 —— 相关条目推荐
   入参：路径参数 id（内容 id）、limit（返回条数，默认 4，范围 1-8）
   返回：data = { list: [{ id, title, category_id, intro }] }
   实现：同分类加分 + 与原文共同双字词数量加分，按得分降序取前 limit 条 */
router.get('/culture/related/:id', cultureController.wcs_related);

module.exports = router;
