// path 模块 + 路径相关的经典坑

const path = require('node:path');

console.log('=== 1. join vs resolve ===');
console.log("join('a', 'b', '..', 'c'):", path.join('a', 'b', '..', 'c')); // 'a/c' 规范化拼接
console.log("resolve('a', 'b'):", path.resolve('a', 'b')); // 拼到【绝对路径】= cwd 为基准
console.log('resolve 以 cwd 为基准！当前 cwd:', process.cwd());

console.log('\n=== 2. 解析路径的各个部分 ===');
const p = path.join(__dirname, 'demo.txt');
console.log('完整路径:', p);
console.log('dirname (目录):', path.dirname(p));
console.log('basename (文件名):', path.basename(p));
console.log('basename 去扩展名:', path.basename(p, '.txt'));
console.log('extname (扩展名):', path.extname(p));

console.log('\n=== 3. 坑：相对路径取决于 cwd，不取决于脚本位置 ===');
// 假设代码里写 fs.readFile('./config.json')
//   在 /Users/lando/Project 运行 → 读 /Users/lando/Project/config.json
//   在 /Users/lando 运行     → 读 /Users/lando/config.json
// 同一个脚本，行为不同！这就是 CLI 工具最经典的 bug 来源
console.log("resolve('./config.json'):", path.resolve('./config.json'));
console.log("resolve('../config.json'):", path.resolve('../config.json'));
console.log('→ 在不同目录运行本脚本，上面两行结果会不同！');

console.log('\n=== 4. 正确姿势：以 __dirname 为锚点 ===');
// __dirname = 脚本文件所在的目录，永远不变
console.log('__dirname:', __dirname);
console.log('同目录的文件:', path.join(__dirname, 'config.json'));
console.log('上一级的文件:', path.join(__dirname, '..', 'README.md'));
console.log('→ 这才是"相对于脚本"的稳定写法');

console.log('\n=== 5. 分隔符与跨平台 ===');
console.log('path.sep:', JSON.stringify(path.sep));      // '/' (macOS/Linux), '\\' (Windows)
console.log('path.delimiter:', JSON.stringify(path.delimiter)); // ':' (macOS), ';' (Windows)
console.log('win 兼容写法: 始终用 join，永远别手写 "/" 拼接');

console.log('\n=== 6. POSIX vs Windows 路径互转（偶尔用）===');
const winPath = 'C:\\Users\\lando\\file.txt';
console.log('win 路径的 basename:', path.win32.basename(winPath));
console.log('转 posix:', path.posix.join('/usr', 'local', 'bin'));
