// worker_threads：CPU 密集任务不阻塞事件循环
// API 和浏览器的 Web Worker 几乎一样 —— 你前端的知识直接复用！

const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');

// ---------- 主线程 / worker 线程共用这一个文件（经典模式） ----------

if (isMainThread) {
  console.log('主线程: 我要跑一个耗时计算，但还希望能同时响应"请求"');

  // 模拟主线程继续处理事件（想象成 HTTP 请求）
  let ticks = 0;
  const timer = setInterval(() => {
    process.stdout.write(`主线程心跳 ${++ticks}\n`);
    if (ticks >= 8) clearInterval(timer);
  }, 200);

  // 派活给 worker
  const worker = new Worker(__filename, {
    workerData: { iterations: 12e6 }, // 传给 worker 的数据
  });

  const start = Date.now();
  worker.on('message', (result) => {
    console.log(`\nworker 完成，结果=${result.toFixed(2)}，耗时 ${Date.now() - start}ms`);
    console.log('↑ 注意：计算期间主线程心跳一直在跳，没有被阻塞！');
    console.log('（对比模块 03 的 04-blocking-demo.js：同样计算放主线程会冻住一切）');
    process.exit(0);
  });
  worker.on('error', (err) => console.error('worker 出错:', err));
} else {
  // ---------- 以下是 worker 线程执行的代码 ----------
  const { iterations } = workerData;

  // CPU 密集计算（故意写得低效）
  let sum = 0;
  for (let i = 0; i < iterations; i++) {
    sum += Math.sqrt(i);
  }

  parentPort.postMessage(sum); // 干完活，报给主线程
}

// 适用场景：图片处理（sharp 底层）、加解密、压缩、JSON 大文本解析……
// 不适用：I/O 密集（事件循环本来就是干这个的，开 worker 纯浪费）
