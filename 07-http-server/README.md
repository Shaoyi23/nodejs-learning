# 07 · 原生 HTTP：不用框架手写 Web 服务器

用 Express 之前先用原生 `http` 模块写一遍——你会明白框架到底帮你省了什么（路由解析、body 解析、错误处理都是手工活）。这也是面试常见题："不用 Express 写一个返回 JSON 的服务器"。

## 核心心智模型

```
浏览器                          Node 服务器
  │  GET /api/users HTTP/1.1        │
  │ ────────────────────────────▶  │  http.createServer((req, res) => {...})
  │                                 │   ↑ 每个 TCP 连接上的每个请求触发一次回调
  │  HTTP/1.1 200 OK                │   req = 可读流（进来的数据）
  │  <────────────────────────────  │   res = 可写流（出去的数据）
```

- `req`（IncomingMessage）是一个 **Readable 流** —— 请求体要靠流读
- `res`（ServerResponse）是一个 **Writable 流** —— 响应体靠流写
- 模块 05 学的 Stream 知识在这里全部落地

## 本模块示例

```bash
cd 07-http-server/examples
node 01-basic-server.js    # 最小服务器 + 原生 API（浏览器访问 http://localhost:3000）
node 02-router.js          # 手写路由 + 返回 JSON（面试题完整答案）
node 03-body-parse.js      # 手写 POST body 解析（体会 Express body-parser 的价值）
node 04-static-server.js   # 手写静态文件服务器（流 + Content-Type + 404）
```

每个示例都要**开着服务器 + 用 curl 或浏览器实际请求**才算学过：

```bash
curl http://localhost:3001/api/users
curl -X POST http://localhost:3001/api/users -H 'Content-Type: application/json' -d '{"name":"yachong"}'
curl http://localhost:3002/README.md    # 静态服务器下载本模块 README
```

## 常用 API 速查

```js
// 请求
req.method            // 'GET' / 'POST'
req.url               // '/api/users?page=1'（含 query，要自己解析）
req.headers           // { 'content-type': 'application/json', ... }（全是小写！）
new URL(req.url, `http://${req.headers.host}`) // 解析 query 的正道

// 响应
res.statusCode = 404;
res.setHeader('Content-Type', 'application/json; charset=utf-8');
res.end(JSON.stringify({ error: 'not found' })); // end = 写完关闭
```

## 和前端知识的连接

你调试接口时看过的请求头/响应头、OPTIONS 预检、`Content-Type` 的重要性、JSON body 是"字符串"要 parse——在原生层全都要自己处理。用 fetch 写过前端的话，现在你站到了线的另一头。

## 练习

1. 给 `02-router.js` 加 `PUT /api/users/:id` 和 `DELETE /api/users/:id`（路由参数要自己写正则或字符串切割解析——做完你会感谢 Express）。
2. 给 `04-static-server.js` 加目录支持：访问 `/` 时返回 `index.html`（不存在则 404）。
3. 思考题：为什么返回中文 JSON 时必须设置 `charset=utf-8`？（提示：模块 05 的 Buffer 编码）
