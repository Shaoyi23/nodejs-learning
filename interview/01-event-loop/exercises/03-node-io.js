// 练习 3：Node 的 I/O 回调里发生了什么
// 先预测，再运行：node interview/01-event-loop/exercises/03-node-io.js
// 答案和逐步解释在 ../solutions.md。

const fs = require('node:fs');

fs.readFile(__filename, () => {
  console.log('I/O 回调开始');

  process.nextTick(() => console.log('nextTick'));
  Promise.resolve().then(() => console.log('Promise'));
  setImmediate(() => console.log('setImmediate'));
  setTimeout(() => console.log('setTimeout'), 0);

  console.log('I/O 回调同步结束');
});
