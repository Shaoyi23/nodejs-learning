// 微任务队列会“清空”，而不是只执行一个
// 运行：node interview/01-event-loop/examples/02-microtask-queue.js

console.log('sync start');

queueMicrotask(() => {
  console.log('microtask A');
  queueMicrotask(() => {
    console.log('microtask C（A 执行时新加入）');
  });
});

Promise.resolve().then(() => {
  console.log('microtask B');
});

setTimeout(() => {
  console.log('timeout（要等微任务全部清空）');
}, 0);

console.log('sync end');

// 输出：
// sync start
// sync end
// microtask A
// microtask B
// microtask C（A 执行时新加入）
// timeout（要等微任务全部清空）
//
// 队列变化（把“当前任务”想成一张必须马上清空的小纸条）：
// 同步代码结束：微任务队列是 [A, B]
// 执行 A：打印 A，同时把 C 放到队尾 -> [B, C]
// 执行 B：打印 B -> [C]
// 执行 C：打印 C -> []
// 微任务清空后，才轮到 setTimeout 的回调。
//
// 关键点：
// 1. 不是“执行一个微任务，就去执行一个宏任务”。
// 2. 每轮微任务检查点会持续执行，直到队列为空；执行过程中新排的微任务也算。
// 3. 所以 C 虽然比 B 晚加入，但它仍然插在 timer 前面。
//    反过来说，如果微任务里无限地再排微任务，定时器和渲染就可能被饿死。
