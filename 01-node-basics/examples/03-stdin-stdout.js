// 标准三流：stdin / stdout / stderr
// 这是 Node 和"终端"交互的方式，也是所有 CLI 工具的基础

// 1. stdout —— 你天天在用的 console.log 的真身
process.stdout.write('stdout: 不换行 '); // console.log 内部就是调用它 + 换行
process.stdout.write('接着写\n');

// 2. stderr —— 错误输出流，和 stdout 是分开的！
// 用途：管道时可以只重定向正常输出，错误不被污染
//   node 03-stdin-stdout.js > out.txt   ← stderr 不会进文件
console.error('stderr: 这行走错误流（终端里通常显示为普通文本，但流是分开的）');

// 3. stdin —— 读取用户输入
// 交互式运行：node 03-stdin-stdout.js，输入文字回车，Ctrl+D 结束
console.log('\n--- 请输入一些文字，回车后我会原样奉还（Ctrl+D 退出）---');

process.stdin.setEncoding('utf8');

process.stdin.on('data', (chunk) => {
  const text = chunk.trim();
  if (text === 'exit') {
    console.log('再见！');
    process.stdin.destroy(); // 关闭输入流，事件循环清空后进程退出
    return;
  }
  process.stdout.write(`你说的是: ${text}\n`);
});

process.stdin.on('end', () => {
  console.log('stdin 结束 (Ctrl+D)');
});

// 注意：只要 stdin 打开着，事件循环就不会空，进程就不会退出
// 这就是 Node "常驻进程" 的第一种体验
