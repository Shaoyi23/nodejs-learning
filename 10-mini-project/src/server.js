// 入口：把各模块组装成一个服务器
// 知识点来源：模块 07（原生 http）+ 03（错误处理）

const http = require('node:http');
const { route } = require('./router');
const audit = require('./audit');

const PORT = process.env.PORT || 3000;

function createServer() {
  return http.createServer(async (req, res) => {
    try {
      // 路由分发（路由内部会处理 body 解析、查询、响应）
      await route(req, res);
    } catch (err) {
      // 模块 03 的教训：async 边界必须有兜底
      console.error('未捕获错误:', err);
      if (res.headersSent) {
        res.destroy(err);
        return;
      }
      const status = Number.isInteger(err.statusCode) ? err.statusCode : 500;
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      // 内部错误详情仅写服务端日志，不回传给客户端。
      res.end(JSON.stringify({ error: status < 500 ? err.message : 'Internal Server Error' }));
    }
  });
}

function start(port = PORT) {
  const server = createServer();

  server.listen(port, () => {
    console.log(`✓ Todo API 运行在 http://localhost:${port}`);
    console.log('  完整请求示例见本模块 README.md');
  });

  // 审计日志（EventEmitter 模块知识落地）
  audit.on('log', (entry) => {
    console.log(`[审计] ${entry.action} ${entry.detail}`);
  });

  // 优雅退出（模块 01 的 process 知识落地）
  process.on('SIGINT', () => {
    console.log('\n收到退出信号，关闭服务器...');
    server.close(() => {
      console.log('已安全退出');
      process.exit(0);
    });
  });

  return server;
}

if (require.main === module) {
  start();
}

module.exports = { createServer, start };
