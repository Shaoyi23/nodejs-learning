// pipe 与 Transform 流：数据处理流水线
// 场景：读文件 → gzip 压缩 → 写到磁盘；流与背压避免把完整输入/输出都缓存在内存中

const fs = require('node:fs');
const zlib = require('node:zlib');
const path = require('node:path');
const { Transform } = require('node:stream');

const srcFile = path.join(__dirname, '..', 'README.md');
const gzipFile = path.join(__dirname, 'demo-output.txt.gz');

// ============ 1. 经典 pipe 链 ============
// 每个 pipe 返回目标流，所以可以链式接龙
fs.createReadStream(srcFile)          // 可读流：一块一块读源文件
  .pipe(zlib.createGzip())            // Transform：压缩每一块
  .pipe(fs.createWriteStream(gzipFile)) // 可写流：写出到文件
  .on('finish', () => {
    const before = fs.statSync(srcFile).size;
    const after = fs.statSync(gzipFile).size;
    console.log(`✓ 压缩完成: ${before} → ${after} 字节`);
    console.log('  整个过程内存里最多只有一个 chunk，复制 10GB 文件也不怕\n');
  });

// ============ 2. 自己写一个 Transform 流 ============
// 把文本流转成大写 —— 相当于流式版的 .map()

class UpperCase extends Transform {
  _transform(chunk, encoding, callback) {
    // chunk 进来 → push 处理后的数据出去 → callback 表示"这一块处理完了"
    this.push(chunk.toString().toUpperCase());
    callback();
  }
}

// 更简单的现代写法：
const { pipeline } = require('node:stream/promises');

async function toUpperFile() {
  await pipeline(
    fs.createReadStream(srcFile),
    new UpperCase(),
    fs.createWriteStream(path.join(__dirname, 'demo-upper.txt'))
  );
  console.log('✓ Transform 流写完，看 demo-upper.txt 全是大写\n');
}

// ============ 3. pipeline()：生产环境推荐的管道方式 ============
// 相比 pipe 链：一处出错全部销毁，不会留下半开状态资源（pipe 不会自动处理错误）

async function withError() {
  try {
    await pipeline(
      fs.createReadStream('/不存在的文件'),
      zlib.createGzip(),
      process.stdout
    );
  } catch (err) {
    console.log('✓ pipeline 捕获到错误并清理了所有流:', err.message);
    console.log('  （pipe 链遇错只会各自报 error 事件，流可能悬空泄漏）\n');
  }
}

(async () => {
  await new Promise((r) => setTimeout(r, 300)); // 等第一个 pipe 完成
  await toUpperFile();
  await withError();
  console.log('→ 生产代码用 stream/promises 的 pipeline()，async/await 风格 + 自动错误清理');
})();
