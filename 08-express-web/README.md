# 08 · Express：框架层与你已经会的世界汇合

上一模块你手写了路由/静态服务，现在会深切体会 Express 的价值。中间件把横切逻辑（日志、解析、认证、错误处理）组织成可组合的请求流水线；不同框架的控制流细节需要分别理解。

> 注：Express 中间件通常是顺序调用的 `next()` 链，不是 Koa 那种 `await next()` 后还能回卷的洋葱模型。此处学习的是可组合的中间件流水线。

## 中间件：一个请求的流水线

```
请求 → [logger] → [bodyParser] → [auth] → [路由处理器] → [404/错误处理] → 响应
        每一层可以 next() 继续、next(err) 交给错误处理，或直接响应
```

```js
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`); // 你想做的事
  next(); // 放行到下一个中间件（忘了写 = 请求卡死挂起！）
});
```

## 快速开始

```bash
cd 08-express-web
npm install        # 首次需要安装依赖（express + nodemon）
npm run dev        # nodemon：保存自动重启（fs.watch 的工程化成品，模块 06 呼应）
```

## 本模块示例

跑起来后按 `server.js` 顶部注释里的 curl 逐个请求：

```bash
curl http://localhost:3000/api/todos
curl -X POST http://localhost:3000/api/todos -H 'Content-Type: application/json' -d '{"title":"学Express"}'
curl http://localhost:3000/health
```

然后**精读 `server.js`，它的注释密度是全项目最高的**。之后看：

- `middleware/logger.js` —— 手写请求日志中间件（对比 morgan）
- `middleware/auth.js` —— API Key 认证中间件
- 思考每个中间件的 `next()` 在哪、不调用会怎样

## Express 帮你做了什么（对照模块 07）

| 原生 http | Express |
|---|---|
| `if (method === 'GET' && path === '/x')` | `app.get('/x', handler)` |
| 手写正则解析 `:id` | `req.params.id` |
| `for await (chunk of req)` + JSON.parse | `express.json()` 一个中间件 |
| 404 手动兜底 | 匹配不到自动进 fallback |
| 错误处理 try/catch 每处写 | 集中式 error middleware（4 参数） |
| — | `express.static()` = 你手写的静态服务器 |

## 练习

1. 写一个 `validate-todo.js` 中间件：POST 时校验 `title` 必填且 ≤ 100 字符，不合法返回 400。
2. 给 PATCH 路由加上"只允许修改 title 和 done 字段"的过滤（防意外覆盖 `id`/`createdAt`）。
3. 用 `curl -X DELETE` 删掉一条 todo，然后思考：HTTP DELETE 要不要带 body？（查资料，没有标准答案，讨论题）
4. 进阶：把 `server.js` 用原生 http 重写一遍（反向练习，模块 07 练习 1 的答案可以参考）。
