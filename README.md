<!-- 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash -->

# 辽韵 · 辽宁文化互动体验应用

以「传承 · 智绘 · 融合」为主题的辽宁文化移动端网站，涵盖 **辽景（山河胜境）· 辽味（舌尖记忆）· 辽风（民俗风情）· 辽韵（非遗瑰宝）** 等板块，提供列表浏览、URL 传参详情、关键词搜索、登录注册、AI 文化助手，以及单文件互动体验主应用（立体文物展示、文物修复拼合、团花剪纸、离线地图）。

本项目为《高级网页设计I》三级项目，前后端分离：前端为**原生 HTML5 / CSS3 / JavaScript（ES6+）**，后端为 **Node.js + Express（RESTful + MVC）**，数据库为 **MySQL**。学号姓名：**810-wcs（王传淞）**。

## 技术架构

| 层 | 技术 | 说明 |
|----|------|------|
| 前端 | 原生 HTML5 + CSS3 + JS(ES6+) | 移动端优先，Flex/Grid 布局，fetch 驱动渲染，**零第三方库、零 CDN** |
| 互动主应用 | `frontend/premium.html`（单文件 SPA） | 自研 Canvas 瓦片地图引擎 + CSS 3D 文物展示 + Canvas 2D 小游戏 |
| 后端 | Node.js + Express 4 | RESTful + MVC（routes / controllers / models），统一响应 `{ code, msg, data }` |
| 数据库 | MySQL 5.7（`mysql2` 连接池） | 分类 / 内容 / 用户三表，字段统一 `wcs_` 前缀 |
| 图标 | 本地 SVG 雪碧图（`frontend/fonts/iconfont.svg`） | 全站 `<use>` 引用 |
| 图表 | 原生 Canvas 2D 手绘 | 后台仪表盘环形图与折线图，无任何图表库 |
| 离线 | Service Worker（`frontend/sw.js`）+ `manifest.webmanifest` | 网络优先 + 图片缓存优先 |

## 环境与依赖

- Node.js ≥ 18（已在 Node 24 验证）
- MySQL ≥ 5.7
- 依赖安装（npm 源已切换至国内镜像）：

```bash
npm config set registry https://registry.npmmirror.com
npm i
```

依赖：`express`、`cors`、`mysql2`、`dotenv`（见 `package.json`）。

## 本地运行步骤

```bash
# 1. 修改 backend/.env 中的数据库连接信息（DB_USER / DB_PASSWORD / DB_HOST / DB_NAME）
# 2. 按 backend/wcs810_database.md 中的 SQL 重建数据库与测试数据
# 3. 启动服务（端口 8810）
node backend/app.js
```

浏览器访问：

```
站点根路径：  http://127.0.0.1:8810/          （自动进入互动体验主应用）
互动主应用：  http://127.0.0.1:8810/premium.html
前台首页：    http://127.0.0.1:8810/index.html
后台管理：    http://127.0.0.1:8810/admin/login.html
```

Windows 下也可双击 `start-server.bat` 一键启动。

### 测试账号

| 端 | 用户名 | 密码 | 说明 |
|----|--------|------|------|
| 前台 | `wcs810` | `810810` | 普通用户 |
| 后台 | `admin` | `admin123` | 管理员（仅该账号可登录后台） |

数据库共 8 个测试用户，另含 zhangsan / lisi / wangwu / zhaoliu / sunqi / zhouba。

## 页面清单（前台 9 页 + 后台 5 页）

前台：`index.html`（首页/一级）、`list.html`（列表/二级）、`detail.html`（详情/三级，URL 传参）、`login.html`、`register.html`、`profile.html`（个人中心）、`search.html`（搜索）、`about.html`（关于）、`premium.html`（互动体验主应用，五视图）。

后台：`admin/login.html`（管理员登录）、`admin/index.html`（仪表盘，原生 Canvas 图表）、`admin/contents.html`、`admin/categories.html`、`admin/users.html`（三实体增删改查 + 搜索 + 分页）。

## 核心功能

- **数据驱动**：19 个 RESTful 接口，统一响应 `{ code, msg, data }`，数据与错误同时输出到浏览器控制台。
- **JS 效果**：轮播图、tab 选项卡、搜索过滤、滚动监听、本地存储（登录态/收藏/搜索历史）、表单校验、Canvas 背景粒子。
- **动画**：transition、keyframes animation、Canvas 粒子。
- **登录注册**：正则校验、Bearer token 登录态、scrypt 加盐密码存储，退出登录同步注销服务端令牌。
- **互动体验**：CSS 3D 文物展示、Canvas 残片拼合、Canvas 团花剪纸、本地瓦片离线地图（拖拽 / 缩放 / 地标信息卡）。
- **LLM 调用**：AI 文化助手（阿里云百炼通义千问，密钥经后端代理不暴露前端，无密钥时回退本地知识库）。
- **后台管理**：内容 / 分类 / 用户三实体完整增删改查 + 关键词搜索 + 分页；未登录访问后台页面由服务端 302 拦截到登录页，未授权访问后台接口返回 401；仪表盘数据来自 MySQL 实时统计。

## 项目结构

```
├── AGENTS.md / agents.md        # 项目开发规则
├── README.md
├── wcs810_prompt.md             # 提示词记录（追加）
├── package.json                 # 依赖清单
├── start-server.bat             # Windows 一键启动
├── deliverables/                # 交付物（源码压缩包、报告）
├── frontend/                    # 前端静态资源（express.static 托管）
│   ├── index.html / list.html / detail.html
│   ├── login.html / register.html / profile.html
│   ├── search.html / about.html
│   ├── premium.html             # 互动体验主应用（自研地图/3D/小游戏）
│   ├── sw.js / manifest.webmanifest
│   ├── css/wangchuansong.css    # 全局样式
│   ├── js/                      # 公共脚本与各页面脚本
│   ├── fonts/iconfont.svg       # iconfont 图标源文件
│   ├── images/                  # 图片素材（含 tiles 离线地图瓦片 z8—z10）
│   └── admin/                   # 后台管理（5 个页面 + css/admin.css + js/ 脚本）
└── backend/                     # Node.js + Express + MySQL
    ├── app.js                   # 服务入口（端口 8810）
    ├── .env                     # 数据库凭据（已在 .gitignore 中）
    ├── config/database.js       # mysql2 连接池
    ├── middlewares/auth.js      # 令牌鉴权 / 管理员鉴权 / 后台页面拦截
    ├── models/                  # categoryModel / contentModel / userModel
    ├── controllers/             # 分类 / 内容 / 用户 / AI / 统计
    ├── routes/                  # index.js（前台）、admin.js（后台）
    ├── utils/response.js        # 统一响应与分页参数
    ├── wcs810_interface.md      # 接口记录（追加）
    └── wcs810_database.md       # 建表与测试数据 SQL（追加）
```

## 命名规范

CSS 类名、JS 变量名、JS 函数名、数据库表名及字段一律以 `wcs_` 开头；每个文件头部含姓名、学号、时间、大模型注释块；详细规则见 `AGENTS.md`。
