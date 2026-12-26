// setTimeout(fn, 0) vs setImmediate(fn)
// 运行：node interview/01-event-loop/examples/05-setimmediate-vs-timeout.js
//
// 先猜：主模块顶层，两者谁先？
// 再看：I/O 回调内部，两者谁先？
// 为了不让两段输出混在一起，第②段用一个小定时器延后启动。

const fs = require('node:fs');

console.log('--- ① 主模块顶层：顺序不保证 ---');
setTimeout(() => console.log('顶层 setTimeout(0)'), 0);
setImmediate(() => console.log('顶层 setImmediate'));

// 先让第①段的定时器有机会执行完，再开始第②段；这里只是为了输出清晰。
setTimeout(() => {
  // 读文件是异步 I/O；它的回调会在后面的 poll 阶段（或相关 I/O 处理阶段）执行。
  fs.readFile(__filename, 'utf8', () => {
    console.log('--- ② I/O 回调内部：经典顺序 ---');
    console.log('I/O 回调同步部分开始');

    setTimeout(() => console.log('I/O 里的 setTimeout(0)'), 0);
    setImmediate(() => console.log('I/O 里的 setImmediate'));

    console.log('I/O 回调同步部分结束');
  });
}, 20);

// 说明：
// 1. 主模块顶层的顺序可能受进程性能、定时器是否到期、Node 版本影响。
//    不要写依赖这个顺序的业务代码。
//    这句脚本多次运行，或者加一段稍长的同步代码，可能观察到两种顺序。
// 2. 在 I/O 回调里同时安排两者时，Node 官方文档的经典示例是：
//    setImmediate 先于 setTimeout(0) 执行。
//    原因：I/O 回调执行完，接下来是 check 阶段（setImmediate），
//    之后才轮到后续迭代里的 timers。
// 3. 但请保留版本意识：Node 20 起，定时器调度有变化（libuv 1.45）。
//    面试可以回答经典结论，同时补一句“顶层不保证，具体顺序要在当前版本实测”。
//
// 面试记忆：
//   顶层：不保证
//   I/O 循环内：官方经典结论是 setImmediate 先
//   工程原则：不要靠这两个 API 的先后表达业务逻辑
