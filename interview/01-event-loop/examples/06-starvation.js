// 微任务 / nextTick 饥饿演示（这是“限量版”，不是让你无限递归！）
// 运行：node interview/01-event-loop/examples/06-starvation.js

console.log('start');

const t0 = Date.now();
const LIMIT = 100_000;
let count = 0;

function tick() {
  count += 1;

  if (count < LIMIT) {
    // 每次执行都再往 nextTick 队列尾部放一个回调。
    // Node 会先把 nextTick 队列清空，所以后面的 Promise、定时器只能看着。
    process.nextTick(tick);
  } else {
    console.log(`nextTick 链结束：执行了 ${count} 次，约 ${Date.now() - t0}ms`);
  }
}

setTimeout(() => {
  console.log(`setTimeout 终于执行：约 ${Date.now() - t0}ms`);
}, 0);

setImmediate(() => {
  console.log(`setImmediate 终于执行：约 ${Date.now() - t0}ms`);
});

Promise.resolve().then(() => {
  console.log(`Promise.then 终于执行：约 ${Date.now() - t0}ms`);
});

process.nextTick(tick);

// 可能的输出（具体毫秒数会变；最上面几行由 nextTick 链占住）：
// start
// nextTick 链结束：执行了 100000 次，约 xxms
// Promise.then 终于执行：约 xxms
// setImmediate / setTimeout 谁先？→ 这两个是顶层安排的，不要依赖它们的顺序
//
// 重点不是毫秒数，而是顺序：
// 1. nextTick 的链一直往队列里加新任务，Node 清空它之前，Promise 微任务没有机会。
// 2. 同理，Promise.then 里无限地排 Promise.then，也会让定时器和渲染一直等。
// 3. 真实项目里不要这样递归，否则轻则接口变慢，重则整个进程“假死”；
//    需要分片执行 CPU 任务时，用 setImmediate / setTimeout 主动让出事件循环，
//    真正的重计算交给 worker_threads 或独立进程。
//
// 试试看：把 LIMIT 改成 1_000_000，观察 setTimeout 的延迟变化。
// 不要把 LIMIT 去掉，也不要在 nextTick 里写没有终止条件的递归调用——那会真的卡死。
