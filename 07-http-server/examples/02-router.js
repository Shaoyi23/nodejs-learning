// 手写路由：原生 http 版（面试题完整答案）
// 体会：没有框架时，"路由"就是你自己写的一堆 if-else / 正则匹配

const http = require('node:http');

// 内存数据库
const users = [
  { id: 'u1', name: 'yachong', role: 'frontend' },
  { id: 'u2', name: 'node', role: 'runtime' },
];

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const { pathname } = url; // '/api/users'（query 已被剥离到 url.searchParams）

  // ---- JSON 响应的工具函数（每个项目都要写的样板） ----
  function json(status, data) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  }

  // ---- 路由匹配：method + pathname ----
  if (req.method === 'GET' && pathname === '/') {
    json(200, { message: '手写路由服务器', routes: ['GET /api/users', 'GET /api/users/:id', 'POST /api/users'] });
    return;
  }

  if (req.method === 'GET' && pathname === '/api/users') {
    // query 参数：?role=frontend
    const role = url.searchParams.get('role');
    const result = role ? users.filter((u) => u.role === role) : users;
    json(200, { data: result, total: result.length });
    return;
  }

  // 路径参数：手动正则解析（Express 的 app.get('/api/users/:id') 机器做的事）
  const detailMatch = pathname.match(/^\/api\/users\/([\w-]+)$/);
  if (req.method === 'GET' && detailMatch) {
    const user = users.find((u) => u.id === detailMatch[1]);
    if (user) {
      json(200, user);
    } else {
      json(404, { error: `user ${detailMatch[1]} 不存在` });
    }
    return;
  }

  if (req.method === 'POST' && pathname === '/api/users') {
    // 读取请求体 —— req 是可读流！（细节在 03 示例展开）
    const body = await readBody(req);
    if (!body.name) {
      json(400, { error: 'name 字段必填' });
      return;
    }
    const user = { id: `u${users.length + 1}`, ...body };
    users.push(user);
    json(201, user); // 创建成功规范用 201
    return;
  }

  // ---- 兜底 404 ----
  json(404, { error: `路由不存在: ${req.method} ${pathname}` });
});

// 读取请求体的通用工具：可读流的经典消费方式
function readBody(req, limit = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error('body 超过 1MB 限制'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

server.listen(3001, () => {
  console.log('✓ 路由服务器: http://localhost:3001');
  console.log('试试:');
  console.log('  curl http://localhost:3001/api/users');
  console.log('  curl "http://localhost:3001/api/users?role=frontend"');
  console.log('  curl http://localhost:3001/api/users/u1');
  console.log(`  curl -X POST http://localhost:3001/api/users -H 'Content-Type: application/json' -d '{"name":"新用户","role":"dev"}'`);
  console.log('  curl http://localhost:3001/no-such-route');
});

// 感受总结：
// - 只是 3 个资源路径就有 30+ 行路由代码，还全在一个函数里
// - 路径参数靠正则、query 靠 URL 解析、body 靠手读流
// - Express 做的事 = 把这些通用逻辑抽出来 → 这就是框架的意义（下一模块）
