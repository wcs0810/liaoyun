/**
 * 后台接口路由（/api/admin/*）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 *
 * 设计说明（答辩要点）：
 * 1. router.use(wcs_requireAdmin) 在第 16 行统一挂载，因此下面每一条后台接口都自动经过管理员鉴权，
 *    不需要逐个再加——鉴权在服务端完成，前端改 JS 或伪造 Cookie 都绕不过。
 * 2. 鉴权逻辑：从 Authorization: Bearer <token> 取令牌，查服务端令牌表得到用户，校验 role === 'admin'；
 *    未登录返回 401，普通用户返回 403。
 * 3. 后台接口共 14 个：仪表盘统计 1 个 + 内容/分类/用户 各 4 个（查、增、改、删），
 *    合计 3 个实体 × 4 = 12 个 CRUD + 1 个统计 + 1 个单条查询。
 * 4. 写操作直接执行 INSERT / UPDATE / DELETE，数据库即时生效（前台刷新即可看到）。
 */
'use strict';

const express = require('express');
const adminController = require('../controllers/adminController');
const contentController = require('../controllers/contentController');
const categoryController = require('../controllers/categoryController');
const userController = require('../controllers/userController');
const { wcs_requireAdmin } = require('../middlewares/auth');

const router = express.Router();

/* 本文件下所有接口统一走管理员鉴权中间件 */
router.use(wcs_requireAdmin);

/* ============ 仪表盘 ============ */

/* GET /api/admin/stat/overview —— 仪表盘统计数据
   返回：data = { contentCount, categoryCount, userCount, catDist, trend }
         catDist 为各分类内容数量（饼图数据），trend 为最近 7 天每天新增数量（折线图数据）
   实现：3 次 COUNT 查询 + 1 次 GROUP BY 分类统计 + 1 次按日期 GROUP BY，由后端算好直接给前端画图 */
router.get('/stat/overview', adminController.wcs_overview);

/* POST /api/admin/upload —— 图片上传（后台"封面图"选图后调用）
   入参（JSON）：data = dataURL 字符串（形如 data:image/jpeg;base64,xxxx）
   返回：data = { url, size }，url 可直接作为内容表的 image 字段值
   实现：base64 解码后写入 frontend/images/，文件名由服务端随机生成，限制 4MB 与 4 种格式 */
router.post('/upload', adminController.wcs_upload);

/* ============ 内容管理（4 个） ============ */

/* GET /api/admin/content —— 后台内容列表
   入参：page、size、kw（关键词，匹配标题或简介）
   返回：data = { list, total, page, size }，比前台多返回 category_name 与创建时间 */
router.get('/content', contentController.wcs_adminList);

/* POST /api/admin/content —— 新增内容
   入参（JSON）：title（必填）、category_id（必填）、intro、detail、image、sort
   返回：data = { id }（新插入记录的自增主键 insertId）
   异常：标题为空或未选分类返回 code=400 */
router.post('/content', contentController.wcs_adminCreate);

/* GET /api/admin/content/:id —— 后台读取单条（编辑前回填表单用）
   入参：路径参数 id
   返回：data = 单条内容；不存在返回 code=404 */
router.get('/content/:id', contentController.wcs_adminDetail);

/* PUT /api/admin/content/:id —— 修改内容
   入参：路径参数 id + JSON 字段（只传要改的字段即可，未传字段沿用数据库原值）
   实现：先按 id 查原记录，再用 wcs_normalize 合并“新值 / 原值”，最后执行 UPDATE */
router.put('/content/:id', contentController.wcs_adminUpdate);

/* DELETE /api/admin/content/:id —— 删除内容
   返回：受影响行数为 0 时说明 id 不存在，返回 code=404
   注意：这是物理删除（DELETE FROM），删掉后无法恢复 */
router.delete('/content/:id', contentController.wcs_adminRemove);

/* ============ 分类管理（4 个） ============ */

/* GET /api/admin/category —— 后台分类列表
   返回：data = { list, total, page, size }，每条额外带 content_count（该分类下内容数量） */
router.get('/category', categoryController.wcs_adminList);

/* POST /api/admin/category —— 新增分类
   入参（JSON）：name（中文名）、code（英文标识，唯一）、sort（排序值）
   异常：name 或 code 为空、code 重复时返回 code=400 */
router.post('/category', categoryController.wcs_adminCreate);

/* PUT /api/admin/category/:id —— 修改分类
   要点：校验 code 唯一性时排除自身，避免“改成自己原来的值”被误判为重复 */
router.put('/category/:id', categoryController.wcs_adminUpdate);

/* DELETE /api/admin/category/:id —— 删除分类
   要点：外键保护——先统计该分类下是否还有内容，有则拒绝删除并提示数量 */
router.delete('/category/:id', categoryController.wcs_adminRemove);

/* ============ 用户管理（4 个） ============ */

/* GET /api/admin/user —— 后台用户列表
   入参：page、size、kw（匹配用户名或昵称）
   返回：data = { list, total, page, size }，不返回密码字段 */
router.get('/user', userController.wcs_adminList);

/* POST /api/admin/user —— 新增用户
   入参（JSON）：username（3-16 位字母数字下划线）、password（≥6 位）、nickname
   要点：密码经 scrypt + 随机盐哈希后入库，数据库中不存明文 */
router.post('/user', userController.wcs_adminCreate);

/* PUT /api/admin/user/:id —— 修改用户
   入参：nickname（可选）、password（可选，留空表示不修改密码） */
router.put('/user/:id', userController.wcs_adminUpdate);

/* DELETE /api/admin/user/:id —— 删除用户
   要点：内置 admin 账号禁止删除，避免把自己锁在系统外 */
router.delete('/user/:id', userController.wcs_adminRemove);

module.exports = router;
