// process：Node 进程本身的信息与控制

// 1. 命令行参数 —— 所有 CLI 工具的起点
// 运行方式：node 02-process.js hello world=1
console.log('argv:', process.argv);
// [0] = node 可执行文件路径
// [1] = 当前脚本路径
// [2...] = 用户传入的参数（注意：是字符串！）
const userArgs = process.argv.slice(2);
console.log('用户参数:', userArgs);

// 实际工程中一般用 util.parseArgs 或 commander 库来解析，但底层就是它

// 2. 环境变量 —— 配置注入的标准方式
// 运行方式：PORT=4000 node 02-process.js
console.log('PORT:', process.env.PORT || '(未设置，默认 3000)');
console.log('PATH 前 50 字符:', process.env.PATH?.slice(0, 50));

// 3. 进程信息
console.log('进程 PID:', process.pid);       // 进程 ID， ps 命令能看到它
console.log('Node 版本:', process.version);   // 'v22.x.x'
console.log('平台:', process.platform);      // 'darwin' (macOS)
console.log('架构:', process.arch);          // 'arm64' 等
console.log('内存占用 (MB):', (process.memoryUsage().rss / 1024 / 1024).toFixed(1));

// 4. 进程退出
// process.exit(0); // 主动退出，0 = 正常结束，非 0 = 出错（写 CLI 时很重要）
// 注意：process.exit 会立刻断掉，未完成的异步操作（比如写日志）会丢，慎用

// 5. 进程事件
process.on('exit', (code) => {
  console.log(`\n进程即将退出，退出码: ${code}`);
});

// Ctrl+C 时触发，做清理工作的机会（比如关数据库连接）
process.on('SIGINT', () => {
  console.log('\n收到 SIGINT (Ctrl+C)，做清理后主动退出');
  process.exit(0);
});

console.log('\n脚本执行完毕，Node 会等待事件循环清空后自动退出');
console.log('试着按 Ctrl+C 体验 SIGINT，或直接结束');
