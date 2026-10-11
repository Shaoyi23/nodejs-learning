// 调试示例 —— 像调试浏览器代码一样调试 Node

// 用法一（推荐）：在 VS Code 里打开本文件，在下面的行号左侧点一下设置断点，
// 然后菜单栏"运行" → "启动调试"，选 Node.js 即可。
// 单步执行时观察侧边栏的"变量"面板。

// 用法二（命令行）：
//   node --inspect-brk 06-debug.js
//   然后打开 chrome://inspect，或 VS Code 的 "附加到 Node 进程"

// 注意 --inspect-brk 会在第一行暂停，--inspect 只开端口不暂停

// 断点打在这些函数内部，观察调用栈：
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

const users = [
  { id: 1, name: 'yachong', role: 'frontend' },
  { id: 2, name: 'node', role: 'runtime' },
];

// ← 在这一行打断点，看看 users 在调试器里长什么样
const total = fibonacci(10);
const names = users.map((u) => u.name).join(', ');

console.log('fibonacci(10) =', total);
console.log('names =', names);

// 你会发现：调试体验和 Chrome DevTools 一模一样，
// 因为 Node 和 Chrome 用的是同一套调试协议（V8 Inspector）
