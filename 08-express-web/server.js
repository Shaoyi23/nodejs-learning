// Express 完整示例：中间件模型 + REST API
// 运行：npm run dev（nodemon 热重启）或 npm start
//
// ⭐ 本文件注释密度全项目最高，建议逐行精读 ⭐
//
// 逐个请求它（保持服务器开着）：
//   curl http://localhost:3000/health
//   curl http://localhost:3000/api/todos
//   curl -X POST http://localhost:3000/api/todos -H 'Content-Type: application/json' -d '{"title":"学Express"}'
//   curl http://localhost:3000/api/todos/1
//   curl -X PATCH http://localhost:3000/api/todos/1 -H 'Content-Type: application/json' -d '{"done":true}'
//   curl http://localhost:3000/api/admin/stats   ← 需要 API Key，观察 401
//   curl -H 'X-API-Key: secret123' http://localhost:3000/api/admin/stats
//   curl http://localhost:3000/no-such-route   ← 看 404 兜底

const express = require('express');
const logger = require('./middleware/logger');
const auth = require('./middleware/auth');

const app = express();

// ==================== 1. 应用级中间件（每个请求都过） ====================

// 手写请求日志（生产用 morgan，原理一致）
app.use(logger);

// JSON body 解析：一行顶模块 07 里 30 行手写解析
// 注意挂载顺序：必须在路由之前，否则路由里 req.body 是 undefined
app.use(express.json());

// ==================== 2. 路由与路由级中间件 ====================

// 简单健康检查（运维/K8s 探活用）
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// 内存数据库
let nextId = 1;
const todos = [
  { id: nextId++, title: '学习原生 http 模块', done: true, createdAt: new Date().toISOString() },
  { id: nextId++, title: '学习 Express 中间件', done: false, createdAt: new Date().toISOString() },
];

// 列表（支持 ?done=true 过滤）
app.get('/api/todos', (req, res) => {
  let result = todos;
  if (req.query.done !== undefined) {
    // ⚠️ query 参数永远是字符串！'true'/'false'，和前端 useSearchParams 一样
    const wantDone = req.query.done === 'true';
    result = todos.filter((t) => t.done === wantDone);
  }
  res.json({ data: result, total: result.length });
});

// 详情（:id 路径参数 —— 对比模块 07 手写正则）
app.get('/api/todos/:id', (req, res) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: `todo ${req.params.id} 不存在` });
    return;
  }
  res.json(todo);
});

// 创建
app.post('/api/todos', (req, res) => {
  if (!req.body.title) {
    res.status(400).json({ error: 'title 必填' }); // 留给练习 1 抽成中间件
    return;
  }
  const todo = { id: nextId++, title: req.body.title, done: false, createdAt: new Date().toISOString() };
  todos.push(todo);
  res.status(201).json(todo);
});

// 更新（部分字段）
app.patch('/api/todos/:id', (req, res) => {
  const todo = todos.find((t) => t.id === Number(req.params.id));
  if (!todo) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  // 只挑白名单字段（防恶意/意外覆盖 id 等）
  const { title, done } = req.body;
  if (title !== undefined) todo.title = title;
  if (done !== undefined) todo.done = Boolean(done);
  res.json(todo);
});

// 删除
app.delete('/api/todos/:id', (req, res) => {
  const idx = todos.findIndex((t) => t.id === Number(req.params.id));
  if (idx === -1) {
    res.status(404).json({ error: 'not found' });
    return;
  }
  const [removed] = todos.splice(idx, 1);
  res.json({ removed, remaining: todos.length }); // 200 带删除对象（也可用 204 无内容）
});

// ==================== 3. 中间件组合实战：认证保护的路由 ====================

// auth 中间件只挂在 /api/admin 上（路由级）
app.get('/api/admin/stats', auth, (req, res) => {
  res.json({ total: todos.length, done: todos.filter((t) => t.done).length, requester: req.user.name });
});

// 静态文件服务 = 模块 07 手写的那 60 行（安全处理它都有）
// app.use(express.static('public'))

// ==================== 4. 兜底与错误处理 ====================

// 404 兜底：走到这里说明上面的路由都没匹配上
app.use((req, res) => {
  res.status(404).json({ error: `路由不存在: ${req.method} ${req.originalUrl}` });
});

// ⭐ 错误处理中间件：固定 4 个参数，Express 靠参数个数识别它
// 同步抛错自动进来；async 路由的错误需要 next(err) 或 express@5 / 库支持
app.use((err, req, res, next) => {
  console.error('未捕获错误:', err.message);
  res.status(err.status || 500).json({ error: '服务器内部错误', message: err.message });
});

// ==================== 启动 ====================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✓ Express 服务器: http://localhost:${PORT}`);
  console.log('  请求列表见本文件头部注释');
});
