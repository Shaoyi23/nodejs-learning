// 阻塞事件循环：Node 新手最致命的认知盲区

const http = require('node:http');

const server = http.createServer((req, res) => {
  if (req.url === '/block') {
    // ⚠️ 把下面的 5e6 改成 5e9 再试试，请求会"冻住"几十秒
    // 这期间所有请求（包括 /fast）都得不到响应 —— 服务器假死
    const start = Date.now();
    let sum = 0;
    for (let i = 0; i < 5e6; i++) {
      sum += Math.sqrt(i);
    }
    res.end(`算了 ${Date.now() - start}ms，sum=${sum.toFixed(0)}\n`);
  } else {
    res.end('fast response!\n');
  }
});

server.listen(3000, () => {
  console.log('服务器: http://localhost:3000');
  console.log('开三个终端分别运行（浏览器也行）：');
  console.log('  curl http://localhost:3000/fast');
  console.log('  curl http://localhost:3000/block');
  console.log('  再来一次 curl http://localhost:3000/fast  ← 排队等着 /block 算完');
  console.log('\n体验完 Ctrl+C 退出');
});

// 结论：
// 1. "Node 单线程"指的是【JS 执行】单线程。
//    I/O（网络/磁盘）由 libuv 线程池和操作系统处理，不阻塞 JS。
// 2. 但 CPU 密集型同步代码会独占这条线程，阻塞所有请求。
//    这就是 Node 的适用边界：I/O 密集 OK，CPU 密集要拆 worker（模块 09）。
// 3. 你前端熟悉的"页面卡死"，在 Node 里叫"服务器无响应"，本质一回事。
