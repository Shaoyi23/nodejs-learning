// POST body 解析专题：req 是流，body 不是"直接就在那"的

const http = require('node:http');

const server = http.createServer(async (req, res) => {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: '只接受 POST（405 Method Not Allowed 的用法）' }));
    return;
  }

  console.log('收到 POST，Content-Type:', req.headers['content-type']);

  // ⚠️ 经典错误示范（初学者 100% 会犯）：
  // console.log(req.body)   // undefined！原生 http 没有 req.body！
  // req.on('data') 之前 body 不会"存在"任何地方，它是流，你必须在 data 事件里收集

  // 手动收集 body（重点！）
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk); // 每个 chunk 是 Buffer
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  console.log('原始 body 字符串:', raw);

  // 根据 Content-Type 决定怎么解析（框架 body-parser 的本质工作）
  const contentType = req.headers['content-type'] || '';
  let parsed;
  if (contentType.includes('application/json')) {
    parsed = raw ? JSON.parse(raw) : {};
  } else if (contentType.includes('application/x-www-form-urlencoded')) {
    // 表单默认格式: name=yachong&role=dev
    parsed = Object.fromEntries(new URLSearchParams(raw));
  } else {
    parsed = { raw };
  }
  console.log('解析后:', parsed);

  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ youSent: parsed, note: 'body 是我从流里攒出来的' }, null, 2));
});

server.listen(3002, () => {
  console.log('✓ Body 解析演示: http://localhost:3002');
  console.log('试试:');
  console.log(`  curl -X POST http://localhost:3002 -H 'Content-Type: application/json' -d '{"name":"yachong","数组":[1,2,3]}'`);
  console.log(`  curl -X POST http://localhost:3002 -d 'name=yachong&role=frontend'  ← 表单格式`);
  console.log('  curl -X POST http://localhost:3002 -d '随便一坨文本'               ← 其他类型`);
  console.log('\n→ 用浏览器的 fetch 写一段调用这个接口的代码，站在服务端视角看看请求');
});

// 大文件上传（multipart/form-data）手动解析非常麻烦 ——
// 真实项目一律用 multer/formidable 库。但要知道它们做的事：
// 就是把 multipart 边界语法解析成文件流。
