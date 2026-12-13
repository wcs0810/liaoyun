/**
 * 前台接口路由（/api/category、/api/content、/api/user、/api/ai）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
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

/* 分类 */
router.get('/category/list', categoryController.wcs_list);

/* 内容 */
router.get('/content/list', contentController.wcs_list);
router.get('/content/detail', contentController.wcs_detail);
router.get('/content/search', contentController.wcs_search);

/* 用户 */
router.post('/user/register', userController.wcs_register);
router.post('/user/login', userController.wcs_login);
router.post('/user/logout', wcs_requireUser, userController.wcs_logout);
router.get('/user/info', wcs_requireUser, userController.wcs_info);

/* AI 文化助手 */
router.post('/ai/chat', wcs_requireUser, aiController.wcs_chat);

/* 文化地图 + 文化对比（为 map.html / compare.html 提供） */
router.get('/culture/cities', cultureController.wcs_cities);
router.get('/culture/city/:cityId', cultureController.wcs_cityContents);
router.get('/culture/all', cultureController.wcs_all);
router.get('/culture/compare', cultureController.wcs_compare);
router.get('/culture/related/:id', cultureController.wcs_related);

module.exports = router;
