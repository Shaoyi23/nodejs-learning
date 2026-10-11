// 逐行读取大文件：readline —— 日志分析的标配姿势
// 场景：服务器每天几 GB 的 access log，不可能 readFileSync 整个读

const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const target = path.join(__dirname, '..', 'README.md');

async function analyze() {
  const fileStream = fs.createReadStream(target, { encoding: 'utf8' });

  // readline 把"字节流"包装成"行流"（内部也是 Transform 思想）
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity, // 兼容 \r\n 和 \n
  });

  let lineCount = 0;
  let streamWordCount = 0;
  let codeLines = 0;

  // 异步迭代器写法（比 rl.on('line') 更优雅，天然串行保证顺序）
  for await (const line of rl) {
    lineCount++;
    // 大小写不敏感统计 "stream"
    streamWordCount += (line.match(/stream/gi) || []).length;
    if (/```/.test(line)) codeLines++;
  }

  console.log(`文件: ${path.relative(process.cwd(), target)}`);
  console.log(`总行数: ${lineCount}`);
  console.log(`包含 "stream"(不区分大小写) 的次数: ${streamWordCount}`);
  console.log(`代码块标记行数: ${codeLines}`);
  console.log('\n→ 无论文件 1MB 还是 10GB，这段代码内存占用都是恒定的（一行一行的量）');

  // 对比：readFileSync 会把整个文件读进内存
  const size = fs.statSync(target).size;
  console.log(`（这个文件才 ${size} 字节所以感觉不到差别，想象它是 1000 万倍大）`);
}

analyze().catch(console.error);
