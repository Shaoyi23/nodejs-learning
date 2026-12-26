// Node 特有：process.nextTick 队列
// 运行：node interview/01-event-loop/examples/04-nexttick.js

console.log('sync start');

process.nextTick(() => {
  console.log('nextTick 1');
  process.nextTick(() => {
    console.log('nextTick 2（在 nextTick 里新加入）');
  });
});

Promise.resolve().then(() => {
  console.log('Promise.then 1');
});

Promise.resolve().then(() => {
  console.log('Promise.then 2');
});

console.log('sync end');

// 输出：
// sync start
// sync end
// nextTick 1
// nextTick 2（在 nextTick 里新加入）
// Promise.then 1
// Promise.then 2
//
// 为什么？
// Node 在调用栈清空后，先处理 nextTick 队列；这个队列也会一直清到空，
// 所以 nextTick 1 里新加的 nextTick 2 会在 Promise.then 之前执行。
// nextTick 队列清空后，再处理 V8 的 Promise 微任务队列。
//
// 设计意图（了解即可）：
// nextTick 让代码有机会在“当前操作结束、事件循环继续”之前完成收尾，
// 例如交出错误、触发回调前把内部状态准备好。它不是一个普通的定时器。
//
// 注意：
// 1. nextTick 是 Node 特有的，不是 ECMAScript 标准的一部分，浏览器没有。
// 2. 它队列排空的行为和 Promise 微任务很像，所以口语里常被归为“微任务类”，
//    但严格说它有自己的 nextTick 队列，并不是 Promise 微任务。
// 3. 不要把“nextTick 永远早于 Promise”背成没有前提的口号：
//    这里说的是顶层脚本结束后的典型顺序。见下面的进阶提醒。
//
// 进阶提醒（面试加分，初学可以先跳过）：
// 在较新的 Node 中实测，如果 nextTick 是在一个 Promise.then 回调内部才安排的：
//   Promise.resolve().then(() => {
//     console.log('promise 1');
//     process.nextTick(() => console.log('nextTick from promise'));
//   });
//   Promise.resolve().then(() => console.log('promise 2'));
// 输出是 promise 1 -> promise 2 -> nextTick from promise，
// 而不是 nextTick 插队到 promise 2 前面。所以面试时更准确的说法是：
// “在常见的回调边界，Node 先清 nextTick 队列，再清 Promise 微任务队列”，
// 而不是把 nextTick 说成一个不受调度边界限制的万能插队通道。
