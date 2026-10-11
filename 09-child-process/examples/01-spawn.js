// spawn：流式调用系统命令 —— CLI 工具集成的基础

const { spawn } = require('node:child_process');

// 场景：在 Node 里调用 git —— 所有 git 相关工具（husky、deploy 脚本）的原理
console.log('=== 1. 基本用法 ===');
const git = spawn('git', ['--version']); // 参数数组，不走 shell，天然防注入
git.stdout.on('data', (data) => console.log('输出:', data.toString().trim()));
git.on('close', (code) => console.log('退出码:', code));

// === 2. 流式透传：输出可能非常大（比如日志、打包产物）===
console.log('\n=== 2. 大输出流式处理（模拟） ===');
// 用 yes 命令制造持续输出；如果系统没有 yes，用 seq
const big = spawn('seq', ['1', '1000000']);
let count = 0;
let bytes = 0;
big.stdout.on('data', (chunk) => {
  bytes += chunk.length;
  count++; // 分块到达，不是一次全到 —— Stream 模块的知识点
});
big.on('close', () => {
  console.log(`收到 ${count} 个 chunk，共 ${(bytes / 1024).toFixed(0)} KB —— 内存里从没有完整文件`);
});

// === 3. 传参数、拿错误 ===
console.log('\n=== 3. 错误处理 ===');
const fail = spawn('ls', ['/不存在的目录']);
fail.stderr.on('data', (d) => console.log('stderr:', d.toString().trim()));
fail.on('close', (code) => console.log('失败命令退出码:', code, '← 非 0 表示出错，脚本要处理'));

// === 4. 管道进子进程（stdin 是可写流）===
console.log('\n=== 4. 和子进程双向通信 ===');
const node = spawn(process.execPath, ['-e', 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log("子进程收到:",s))']);
node.stdout.on('data', (d) => console.log(d.toString().trim()));
node.stdin.write('你好，来自父进程');
node.stdin.end(); // 告诉子进程输入结束

// spawn vs exec 选择：
// - 输出大/需要流 → spawn
// - 只要小结果、想用 shell 语法（|、>、$VAR）→ exec（但要小心注入！见 02）
