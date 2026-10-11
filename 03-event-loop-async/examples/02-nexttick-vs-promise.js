// process.nextTick vs Promise 微任务

Promise.resolve().then(() => console.log('A: Promise 微任务'));
process.nextTick(() => console.log('B: nextTick'));

Promise.resolve().then(() => console.log('C: Promise 微任务'));
process.nextTick(() => console.log('D: nextTick'));

// 输出：B D A C —— 所有 nextTick 排在所有 Promise 之前
//
// nextTick 的设计目的（了解即可）：让模块在"返回之后、事件循环继续之前"
// 有机会完成初始化，比如 EventEmitter 构造后立刻绑定监听器。
//
// 危险：nextTick 里再塞 nextTick 可以无限递归阻塞 I/O ——
// while 循环版的事件循环饿死，永远轮不到 poll 阶段处理 I/O

// 补充：nextTick 回调之间还能互相插队
process.nextTick(() => {
  console.log('E: nextTick 套 nextTick');
  process.nextTick(() => console.log('F: 我是 E 塞进来的，依然在所有 Promise 前'));
});
Promise.resolve().then(() => console.log('G: Promise 永远等 nextTick 队列清空'));
