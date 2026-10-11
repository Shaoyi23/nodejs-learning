// Stream 基础：可读流、可写流，以及著名的背压问题

const fs = require('node:fs');
const { Readable, Writable } = require('node:stream');
const path = require('node:path');

// ============ 1. 可读流：分块消费数据 ============
console.log('=== 1. 可读流 ===');

// 从内存造一个可读流（也可用 fs.createReadStream 消费真文件）
const readable = Readable.from(['春眠不觉晓', '处处闻啼鸟', '夜来风雨声', '花落知多少']);

readable.on('data', (chunk) => {
  console.log('  data 事件, chunk =', JSON.stringify(chunk));
});
readable.on('end', () => console.log('  end: 流结束'));

// ============ 2. 可写流 ============
console.log('\n=== 2. 可写流 ===');

const writable = fs.createWriteStream(path.join(__dirname, 'demo-output.txt'));
writable.write('第一行\n', () => console.log('  第 1 次写完成'));
writable.write('第二行\n', () => console.log('  第 2 次写完成'));
writable.end('结束！', () => console.log('  end() 之后流关闭，文件落盘'));

// ============ 3. 背压（Backpressure）⭐ 面试必考 ============
console.log('\n=== 3. 背压：write() 会告诉你"吃不下了" ===');

// 模拟：高速生产者（读本地大文件）→ 慢速消费者（假想慢网络）
const src = fs.createReadStream(path.join(__dirname, '..', 'README.md'));
const slowSink = new Writable({
  write(chunk, enc, callback) {
    // 模拟慢速消费：延迟 200ms 才能处理下一块
    setTimeout(() => {
      console.log(`  慢消费者消化了 ${chunk.length} 字节`);
      callback(); // 处理完必须调 callback，否则流卡住
    }, 200);
  },
});

let backpressureCount = 0;
src.on('data', (chunk) => {
  const ok = slowSink.write(chunk);
  if (!ok) {
    // write() 返回 false = 消费者内部缓冲已满（highWaterMark 默认 16KB... 对对象流是 16 个）
    backpressureCount++;
    console.log(`  ⚠️ 第 ${backpressureCount} 次背压！暂停读取`);
    src.pause(); // 正确做法：暂停可读流
    slowSink.once('drain', () => {
      console.log('  ✓ drain 事件：消费者消化完了，恢复读取');
      src.resume();
    });
  }
});
src.on('end', () => {
  console.log('  读完了，结束消费者');
  slowSink.end();
});

// pipe() = 上面这套 pause/resume/drain 的自动化封装：
//   src.pipe(slowSink)
// 这就是"能用 pipe 就用 pipe"的原因 —— 手写背压逻辑又长又容易错
