// 最小的 HTTP 服务器 + 原生 API 速览
// 运行后浏览器打开 http://localhost:3000 体验

const http = require('node:http');

const server = http.createServer((req, res) => {
  // 这就是 Express 里 app.use/callback 的原型：每个请求进来触发一次

  // ---- req：请求信息（IncomingMessage，是个可读流） ----
  console.log(`${req.method} ${req.url}`);
  console.log('  host:', req.headers.host);
  console.log('  user-agent 前 30 字:', req.headers['user-agent']?.slice(0, 30));
  console.log('  HTTP 版本:', req.httpVersion);

  // ---- res：响应（ServerResponse，是个可写流） ----
  // 三段式：状态码 → 头 → 体
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  // 也可以一次性 writeHead
  // res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });

  res.end(`<!DOCTYPE html>
<html><body style="font-family: sans-serif; max-width: 600px; margin: 40px auto">
  <h1>Hello from 原生 Node HTTP!</h1>
  <p>你访问了: <code>${req.url}</code>，方法是 <code>${req.method}</code></p>
  <p>试试在 URL 后面加 ?name=你的名字，然后看页面变化</p>
</body></html>`);

  // end() 之后这个请求就结束了。res 既是流：也可以 res.write() 多次再 end()
});

server.listen(3000, () => {
  console.log('✓ 服务器运行在 http://localhost:3000');
  console.log('  浏览器打开它，或 curl http://localhost:3000');
  console.log('  观察这里的请求日志，Ctrl+C 关闭');
});

// 扩展点（了解）：
// - server 是个 EventEmitter：'connection' / 'close' / 'error' 事件
// - req/res 也是：流相关的所有事件都能用
// - HTTP keep-alive：Node 默认支持，浏览器复用 TCP 连接
