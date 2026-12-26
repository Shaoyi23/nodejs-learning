// 事件循环第一课：同步代码 vs 微任务 vs 定时器
// 先自己预测 1~5 的顺序，再运行：
//   node interview/01-event-loop/examples/01-basic-order.js

console.log('1 同步：脚本开始');

setTimeout(() => {
  console.log('5 定时器回调（等事件循环安排）');
}, 0);

Promise.resolve().then(() => {
  console.log('3 Promise.then（微任务）');
});

queueMicrotask(() => {
  console.log('4 queueMicrotask（微任务）');
});

console.log('2 同步：脚本结束');

// 输出：
// 1 同步：脚本开始
// 2 同步：脚本结束
// 3 Promise.then（微任务）
// 4 queueMicrotask（微任务）
// 5 定时器回调（等事件循环安排）
//
// 为什么？
// 1. 同步代码在调用栈里一口气执行完，所以 1、2 连着出现。
// 2. Promise.then 和 queueMicrotask 的“回调”都是微任务，不会阻塞当前代码。
//    它们按进入微任务队列的先后执行：先 3，后 4。
// 3. setTimeout(fn, 0) 只是“尽快安排”，不是“立刻执行”。
//    定时器回调要等当前脚本和所有微任务都处理完，才轮到它。
//
// 试试看：把 Promise.resolve().then(...) 和 queueMicrotask(...) 这两个代码块互换位置，
// 输出会变成什么？为什么？
