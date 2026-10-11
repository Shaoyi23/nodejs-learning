# 10 · 综合实战：Todo REST API（零依赖）

## 项目说明

把你前 9 个模块学的全部串起来，写一个**不用任何第三方包**的完整 REST API 服务：

- 模块 02 → CJS 模块拆分（router / store / utils 分层）
- 模块 03 → async 错误处理与并发
- 模块 04 → EventEmitter 做操作审计日志
- 模块 05 → Stream 处理请求体
- 模块 06 → JSON 文件持久化（原子写入）
- 模块 07 → 原生 http 服务器 + 手写路由

## 运行

```bash
cd 10-mini-project
npm start        # 默认 3000 端口
PORT=4000 npm start
```

## 测试

本模块使用 Node.js 内置的 `node:test`，不需要安装第三方依赖。

```bash
cd 10-mini-project
npm test
```

测试会启动一个临时端口的真实 HTTP 服务，并把数据写到临时目录，避免污染本地学习数据。

## API 一览

```bash
# 列表（支持 ?done=true / ?q=关键词）
curl http://localhost:3000/api/todos

# 创建
curl -X POST http://localhost:3000/api/todos \
  -H 'Content-Type: application/json' \
  -d '{"title":"完成 Node 学习","tags":["学习"]}'

# 详情 / 更新 / 删除
curl http://localhost:3000/api/todos/<id>
curl -X PATCH http://localhost:3000/api/todos/<id> -H 'Content-Type: application/json' -d '{"done":true}'
curl -X DELETE http://localhost:3000/api/todos/<id>

# 统计
curl http://localhost:3000/api/stats
```

## 代码结构（先读 README 再读代码，按此顺序）

```
src/
├── server.js      # 入口：启动 http 服务器，把请求交给 router
├── router.js      # 路由分发：method + pathname → handler 映射表
├── store.js       # 数据层：JSON 文件持久化（原子写入）
├── utils.js       # 工具：从可读流解析 JSON body（含大小限制）+ JSON 响应
└── audit.js       # EventEmitter：写审计日志（每次写操作触发）
```

## 进阶挑战（完成基础版后）

1. **加认证**：实现 `X-API-Key` 中间件层（模块 08 的思路在原生层实现）
2. **加并发安全**：用写队列把并发写请求串行化（提示：Promise 链）
3. **换持久层**：把 store.js 换成内存 + 定时批量落盘（写缓冲）
4. **加集成测试**：node:test 内置测试框架给 API 写测试（用 fetch 请求自己）
5. **对接前端**：写一个 React 页面消费这套 API——**全栈闭环**，这是你熟悉的世界
