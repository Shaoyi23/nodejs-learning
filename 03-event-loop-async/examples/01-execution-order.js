// 综合执行顺序题 —— 先自己写下你认为的输出顺序，再运行验证！

console.log('1: 同步 - 脚本开始');

setTimeout(() => {
  console.log('2?: setTimeout 0ms (timers 阶段)');
}, 0);

setImmediate(() => {
  console.log('3?: setImmediate (check 阶段)');
});

Promise.resolve().then(() => {
  console.log('4?: Promise then (微任务)');
});

process.nextTick(() => {
  console.log('5?: process.nextTick (Node 独有，比 Promise 还快)');
});

console.log('6: 同步 - 脚本结束');

// ============ 正确答案 ============
// 1: 同步 - 脚本开始
// 6: 同步 - 脚本结束
// 5?: process.nextTick
// 4?: Promise then
// 2?: setTimeout 0ms   ← 和 setImmediate 的顺序在同一轮里不确定！
// 3?: setImmediate
//
// 记忆口诀：
//   同步代码一口气跑完
//   → nextTick 先清空
//   → Promise 微任务清空
//   → 进入事件循环各阶段（timers → poll → check ...）
//
// setTimeout(0) 实际会被强制为 1ms，
// 处于第一轮循环的 timers 阶段时可能还没到 1ms，
// 所以它和 setImmediate 谁先谁后取决于进入循环的时刻 —— 见 03 示例
