<!--
姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
-->

# AGENTS.md — 项目开发规则

本文件为长期生效的项目规则。凡向 AI 下达开发指令（含以往与今后所有指令），均须按本文件执行。

## 一、项目结构与技术栈

### 1. 前端：`frontend/`

- 原生 HTML、CSS、JavaScript，**禁止使用任何第三方库、框架、CDN 链接**。
- 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）。
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；**文件名包含 `detail` 的页面除外**。

### 2. 后端：`backend/`

- Node.js + Express，RESTful + MVC 风格。
- 所有接口以 `/api/` 为前缀。
- 端口固定为 `8xxx`（xxx 为本人学号最后三位）：本人学号 810 → **端口 8810**。
- 使用 `express.static` 托管 `frontend/` 静态资源目录。
- 通过 `cors` 中间件开放全部跨域访问（本配置仅用于课程作业）。

### 3. 依赖安装

```bash
# 预先将 npm 源切换为国内镜像
npm config set registry https://registry.npmmirror.com

# 安装依赖
npm i 包名
```

### 4. 数据库：MySQL

- 用户名 `root`；密码等凭据**只写入 `backend/.env`**，变量名：
  `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`。
- 凭据**不得出现在代码中，也不得出现在本 AGENTS.md 中**。
- `.env` 必须同时加入 `.gitignore`（本项目 `.gitignore` 已包含 `.env`）。
- 根据后端需要自行建立和修改数据库表；**每张表建立后，插入至少 8 条有真实业务意义的测试数据**。

## 二、命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 **`wcs_`** 开头。
- 每个文件头部包含注释块：

```
姓名：王传淞（wcs-810）｜学号：810｜时间：yyyy-mm-dd｜大模型：{本次使用的大模型名称}
```

## 三、记录文件（一律追加写入，禁止覆盖已有内容）

| 文件 | 追加内容 |
|------|----------|
| `wcs810_prompt.md`（项目根目录） | 每次向 AI 发出开发指令后追加：时间 ｜ 提示词全文 ｜ 大模型名称 |
| `backend/wcs810_interface.md` | 每次创建或修改接口后追加：接口路径 ｜ HTTP 方法 ｜ 请求参数（含示例）｜ 响应格式（含 JSON 示例）｜ 修改时间 |
| `backend/wcs810_database.md` | 每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT）；要求仅凭此文件即可在新机器上完整重建数据库 |

### 统一 JSON 响应格式

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。
