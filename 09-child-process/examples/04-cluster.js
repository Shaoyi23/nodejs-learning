// cluster：多核 HTTP 服务器 —— 每个 CPU 核一个进程

const cluster = require('node:cluster');
const http = require('node:http');
const os = require('node:os');

// cluster.isPrimary 判断当前进程是不是主进程（老代码叫 isMaster）
if (cluster.isPrimary) {
  console.log(`主进程 PID=${process.pid}`);

  // 有几个 CPU 核就开几个 worker（你的 Mac 大概 8~10 核）
  const workers = Math.min(os.cpus().length, 4); // 演示用，限制 4 个
  console.log(`fork ${workers} 个 worker...\n`);

  for (let i = 0; i < workers; i++) {
    const worker = cluster.fork();
    console.log(`  worker#${worker.id} PID=${worker.process.pid}`);
  }

  cluster.on('exit', (worker, code) => {
    console.log(`worker ${worker.process.pid} 挂了（code=${code}），1 秒后重启`);
    setTimeout(() => cluster.fork(), 1000); // 简易高可用
  });
} else {
  // 每个 worker 跑同一个 HTTP 服务
  // 操作系统把连接分摊给所有进程 → 多核并行处理请求
  http
    .createServer((req, res) => {
      // 模拟一点耗时
      const sum = Array.from({ length: 1e6 }, (_, i) => Math.sqrt(i)).reduce((a, b) => a + b, 0);
      res.end(`来自 worker PID=${process.pid}: ${sum.toFixed(0)}\n`);
    })
    .listen(3000, () => {
      console.log(`worker PID=${process.pid} 监听 3000`);
    });

  // ⭐ 关键认知：cluster 的 worker 通过主进程协调共享服务器句柄，
  // 由 Node/操作系统将连接分配给 worker；不要把这等同于 SO_REUSEPORT。
}

// 试压一下（开两个终端）：
//   终端1: node 04-cluster.js
//   终端2: for i in {1..10}; do curl http://localhost:3000; done
//   → 观察响应来自不同的 PID！
//
// 生产环境：PM2（pm2 start app.js -i max）或容器编排多副本，
// 底层就是这套机制。
