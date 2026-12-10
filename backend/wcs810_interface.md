<!-- 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash -->

# 接口文档（按创建/修改顺序追加）

统一响应格式：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 成功；`400` 参数错误；`401` 未登录或无权限；`404` 资源不存在；`500` 服务器内部错误。

服务地址：`http://127.0.0.1:8810`，全部接口前缀 `/api`。

---

## 一、前台接口

### 1. 分类列表

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/category/list` |
| HTTP 方法 | GET |
| 请求参数 | 无 |

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": [
    { "id": 1, "name": "辽景", "code": "jing", "sort": 1 },
    { "id": 2, "name": "辽味", "code": "wei", "sort": 2 }
  ]
}
```

修改时间：2026-12-07

---

### 2. 内容列表

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/content/list` |
| HTTP 方法 | GET |
| 请求参数 | `page`（页码，默认 1）、`size`（每页条数，默认 8，最大 50）、`category`（分类 id，0 表示全部） |

请求示例：`/api/content/list?page=1&size=8&category=0`

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 1,
        "title": "鸭绿江断桥",
        "category_id": 1,
        "intro": "见证历史的钢铁之桥",
        "image": "images/img_017.jpg",
        "sort": 1,
        "create_time": "2026-11-30 13:50:45"
      }
    ],
    "total": 50,
    "page": 1,
    "size": 8
  }
}
```

修改时间：2026-12-07

---

### 3. 内容详情

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/content/detail` |
| HTTP 方法 | GET |
| 请求参数 | `id`（内容 id，必填） |

请求示例：`/api/content/detail?id=1`

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "id": 1,
    "title": "鸭绿江断桥",
    "category_id": 1,
    "intro": "见证历史的钢铁之桥",
    "detail": "鸭绿江断桥位于丹东……",
    "image": "images/img_017.jpg",
    "sort": 1,
    "create_time": "2026-11-30 13:50:45"
  }
}
```

失败示例（id 不存在）：

```json
{ "code": 404, "msg": "内容不存在", "data": null }
```

修改时间：2026-12-07

---

### 4. 内容搜索

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/content/search` |
| HTTP 方法 | GET |
| 请求参数 | `kw`（关键词）、`page`、`size` |

请求示例：`/api/content/search?kw=锅包肉&page=1&size=8`

响应示例同内容列表（`data.list / total / page / size`）。

修改时间：2026-12-07

---

### 5. 用户注册

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/user/register` |
| HTTP 方法 | POST |
| 请求参数 | `username`（3-16 位字母/数字/下划线）、`password`（≥6 位）、`nickname`（可选） |

请求示例：

```json
{ "username": "testuser", "password": "123456", "nickname": "测试用户" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "3f2a1c……",
    "user": { "id": 9, "username": "testuser", "nickname": "测试用户" }
  }
}
```

失败示例：

```json
{ "code": 400, "msg": "用户名已存在", "data": null }
```

修改时间：2026-12-07

---

### 6. 用户登录

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/user/login` |
| HTTP 方法 | POST |
| 请求参数 | `username`、`password` |

请求示例：

```json
{ "username": "admin", "password": "admin123" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "7904afcf4643……",
    "user": { "id": 1, "username": "admin", "nickname": "管理员" }
  }
}
```

说明：管理员（`admin`）登录成功时额外下发 HttpOnly Cookie `wcs_admin_token`，用于后台页面的服务端拦截。

修改时间：2026-12-07

---

### 7. 退出登录

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/user/logout` |
| HTTP 方法 | POST |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |

响应示例：

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

修改时间：2026-12-07

---

### 8. 当前用户信息

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/user/info` |
| HTTP 方法 | GET |
| 请求参数 | 请求头 `Authorization: Bearer <token>` |

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": { "id": 1, "username": "admin", "nickname": "管理员", "create_time": "2026-12-07 10:00:00" }
}
```

修改时间：2026-12-07

---

### 9. AI 文化助手

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/ai/chat` |
| HTTP 方法 | POST |
| 请求参数 | `question`（问题，必填）；请求头需登录令牌 |

请求示例：

```json
{ "question": "介绍一下锅包肉" }
```

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "answer": "锅包肉是东北名菜……",
    "source": "local"
  }
}
```

说明：配置环境变量 `DASHSCOPE_API_KEY` 后调用阿里云百炼通义千问，`source` 返回 `dashscope`；未配置时使用本地知识库兜底。

修改时间：2026-12-07

---

## 二、后台接口（均需管理员令牌）

### 10. 仪表盘统计

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/stat/overview` |
| HTTP 方法 | GET |
| 请求参数 | 请求头 `Authorization: Bearer <token>`（管理员） |

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "contentCount": 50,
    "categoryCount": 8,
    "userCount": 8,
    "catDist": [{ "id": 1, "name": "辽景", "value": 12 }],
    "trend": [{ "date": "2026-12-05", "count": 8 }]
  }
}
```

修改时间：2026-12-07

---

### 11. 后台内容列表

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/content` |
| HTTP 方法 | GET |
| 请求参数 | `page`、`size`、`kw`（标题/简介关键词） |

请求示例：`/api/admin/content?page=1&size=8&kw=故宫`

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [
      {
        "id": 9,
        "title": "沈阳故宫",
        "category_id": 1,
        "intro": "清代初期皇宫，世界遗产",
        "detail": "沈阳故宫，又称盛京皇宫……",
        "image": "images/img_025.jpg",
        "sort": 9,
        "create_time": "2026-11-30 13:50:45",
        "category_name": "辽景"
      }
    ],
    "total": 1,
    "page": 1,
    "size": 8
  }
}
```

修改时间：2026-12-07

---

### 12. 后台新增内容

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/content` |
| HTTP 方法 | POST |
| 请求参数 | `title`（必填）、`category_id`（必填）、`intro`、`detail`、`image`、`sort` |

请求示例：

```json
{ "title": "测试条目", "category_id": 1, "intro": "临时", "detail": "临时正文", "image": "images/img_017.jpg", "sort": 99 }
```

响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 51 } }
```

修改时间：2026-12-07

---

### 13. 后台内容详情 / 修改 / 删除

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/content/:id` |
| HTTP 方法 | GET（详情）、PUT（修改）、DELETE（删除） |
| 请求参数 | 路径参数 `id`；PUT 请求体同新增 |

PUT 请求示例：

```json
{ "title": "测试条目改", "category_id": 2, "intro": "改后", "detail": "改后正文", "image": "images/img_018.jpg", "sort": 1 }
```

修改响应示例：

```json
{ "code": 0, "msg": "更新成功", "data": null }
```

删除响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": null }
```

修改时间：2026-12-07

---

### 14. 后台分类列表

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/category` |
| HTTP 方法 | GET |
| 请求参数 | `page`、`size`、`kw`（名称/英文标识） |

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [{ "id": 1, "name": "辽景", "code": "jing", "sort": 1, "content_count": 12 }],
    "total": 8,
    "page": 1,
    "size": 8
  }
}
```

修改时间：2026-12-07

---

### 15. 后台新增分类

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/category` |
| HTTP 方法 | POST |
| 请求参数 | `name`（必填）、`code`（必填，唯一）、`sort` |

请求示例：

```json
{ "name": "辽俗", "code": "su", "sort": 9 }
```

响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 9 } }
```

修改时间：2026-12-07

---

### 16. 后台分类修改 / 删除

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/category/:id` |
| HTTP 方法 | PUT（修改）、DELETE（删除） |
| 请求参数 | 路径参数 `id`；PUT 请求体 `name`、`code`、`sort` |

删除被占用分类的失败示例：

```json
{ "code": 400, "msg": "该分类下仍有 12 条内容，请先调整分类", "data": null }
```

修改时间：2026-12-07

---

### 17. 后台用户列表

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/user` |
| HTTP 方法 | GET |
| 请求参数 | `page`、`size`、`kw`（账号/昵称） |

响应示例：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "list": [{ "id": 1, "username": "admin", "nickname": "管理员", "create_time": "2026-12-07 10:00:00" }],
    "total": 8,
    "page": 1,
    "size": 8
  }
}
```

修改时间：2026-12-07

---

### 18. 后台新增用户

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/user` |
| HTTP 方法 | POST |
| 请求参数 | `username`（必填）、`password`（必填，≥6 位）、`nickname` |

请求示例：

```json
{ "username": "newuser", "password": "123456", "nickname": "新用户" }
```

响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "id": 9 } }
```

修改时间：2026-12-07

---

### 19. 后台用户修改 / 删除

| 项目 | 内容 |
|------|------|
| 接口路径 | `/api/admin/user/:id` |
| HTTP 方法 | PUT（修改）、DELETE（删除） |
| 请求参数 | 路径参数 `id`；PUT 请求体 `nickname`、`password`（可选，留空表示不修改密码） |

删除管理员的失败示例：

```json
{ "code": 400, "msg": "管理员账号不可删除", "data": null }
```

修改时间：2026-12-07
