// setTimeout(fn, 0) vs setImmediate(fn)

// 场景一：主模块（脚本顶层）中 —— 顺序不确定！
setTimeout(() => console.log('setTimeout（timers 阶段）'));
setImmediate(() => console.log('setImmediate（check 阶段）'));

// 场景二：I/O 回调中 —— setImmediate 一定先于 setTimeout
const fs = require('node:fs');

fs.readFile(__filename, () => {
  setTimeout(() => console.log('I/O 回调里的 setTimeout'));
  setImmediate(() => console.log('I/O 回调里的 setImmediate ← 一定先打印'));

  // 原因：poll 阶段执行完 readFile 回调后，
  // 下一个阶段就是 check（setImmediate），再下一轮循环才轮到 timers（setTimeout）
});

// 原因（场景一）：主脚本跑完后，进入事件循环前，libuv 需要检查
// "现在离 timers 最近的一次到期还有多久"。如果 < 1ms，timers 阶段会先执行；
// 否则跳过 timers 先走 poll → check。耗时取决于机器当时的状态，所以"不确定"。
//
// 记住结论就够了：
//   顶层：不确定（别依赖这个顺序写代码）
//   I/O 回调内：setImmediate 必赢
