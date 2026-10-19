// 手写静态文件服务器：Stream 模块的落地实战
// 这就是 nginx / express.static 的极简版

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

// 安全：把用户输入的 URL 路径限制在指定目录内，防止 ../../ 读到系统文件（路径穿越攻击！）
const ROOT = path.join(__dirname, '..'); // 服务 07-http-server 整个目录

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain; charset=utf-8',
};

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET') {
    res.writeHead(405).end('只支持 GET');
    return;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }
  // 解析成绝对路径后用 path.relative 判定边界。startsWith(ROOT) 会误放行
  // ROOT-sibling 这类同前缀目录；path 也要按当前平台规则处理。
  const filePath = path.resolve(ROOT, `.${decoded.replaceAll('/', path.sep)}`);
  const relativePath = path.relative(ROOT, filePath);
  if (relativePath === '..' || relativePath.startsWith(`..${path.sep}`) || path.isAbsolute(relativePath)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  const safePath = relativePath || '.';

  // 检查文件（existsSync 的正确用法：这里必须知道"是不是文件"才能决定流式打开）
  let stat;
  try {
    stat = await fs.promises.stat(filePath);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`404: ${safePath} 不存在`);
    return;
  }

  if (!stat.isFile()) {
    res.writeHead(400).end('只支持文件（练习 2：给这里加目录支持）');
    return;
  }

  // ---- 核心：用流回传文件 ----
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
  });

  // createReadStream(读盘) → pipe(背压自动处理) → res(网络可写流)
  // 假设文件 2GB：内存里永远只有 64KB 的 chunk 在流动
  const fileStream = fs.createReadStream(filePath);
  fileStream.on('error', (err) => {
    console.error('读取文件失败:', err.message);
    if (!res.headersSent) res.writeHead(500);
    res.destroy(err);
  });
  fileStream.pipe(res);
});

server.listen(3003, () => {
  console.log(`✓ 静态服务器: http://localhost:3003`);
  console.log(`  根目录: ${ROOT}`);
  console.log('试试:');
  console.log('  curl http://localhost:3003/README.md');
  console.log('  浏览器打开 http://localhost:3003/examples/01-basic-server.js');
  console.log('  curl http://localhost:3003/../../etc/passwd   ← 被安全检查挡住');
});
