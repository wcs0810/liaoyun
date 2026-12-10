/**
 * 后台接口路由（/api/admin/*，全部经管理员鉴权中间件）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const express = require('express');
const adminController = require('../controllers/adminController');
const contentController = require('../controllers/contentController');
const categoryController = require('../controllers/categoryController');
const userController = require('../controllers/userController');
const { wcs_requireAdmin } = require('../middlewares/auth');

const router = express.Router();

router.use(wcs_requireAdmin);

/* 仪表盘统计 */
router.get('/stat/overview', adminController.wcs_overview);

/* 内容管理 */
router.get('/content', contentController.wcs_adminList);
router.post('/content', contentController.wcs_adminCreate);
router.get('/content/:id', contentController.wcs_adminDetail);
router.put('/content/:id', contentController.wcs_adminUpdate);
router.delete('/content/:id', contentController.wcs_adminRemove);

/* 分类管理 */
router.get('/category', categoryController.wcs_adminList);
router.post('/category', categoryController.wcs_adminCreate);
router.put('/category/:id', categoryController.wcs_adminUpdate);
router.delete('/category/:id', categoryController.wcs_adminRemove);

/* 用户管理 */
router.get('/user', userController.wcs_adminList);
router.post('/user', userController.wcs_adminCreate);
router.put('/user/:id', userController.wcs_adminUpdate);
router.delete('/user/:id', userController.wcs_adminRemove);

module.exports = router;
