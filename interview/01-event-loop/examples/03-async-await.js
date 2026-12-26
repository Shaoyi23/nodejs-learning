// async/await 没有魔法：async 函数在第一个 await 前同步执行
// 运行：node interview/01-event-loop/examples/03-async-await.js

console.log('1 同步：点单');

setTimeout(() => {
  console.log('5 定时器回调');
}, 0);

async function makeTea() {
  console.log('2 async 函数同步部分：开始做茶');

  // await 会暂停 makeTea 这个函数的执行，把“await 后面的代码”交给微任务队列。
  // 注意：它不会暂停整个程序，也不会开启一个新线程。
  await Promise.resolve();

  console.log('4 await 之后：茶好了（作为微任务继续）');
}

makeTea();

console.log('3 同步：接待下一位');

// 输出：
// 1 同步：点单
// 2 async 函数同步部分：开始做茶
// 3 同步：接待下一位
// 4 await 之后：茶好了（作为微任务继续）
// 5 定时器回调
//
// 执行过程：
// 1. 同步打印 1，注册定时器（此时它还在“等时间到”）。
// 2. 调用 makeTea()：同步打印 2，遇到 await，暂停 makeTea，
//    把后续代码排进微任务队列；makeTea() 立刻返回一个 Promise。
// 3. 继续当前的同步代码，打印 3。
// 4. 同步代码结束，先清空微任务：打印 4。
// 5. 微任务清空后，事件循环才处理定时器：打印 5。
//
// 记住两句话：
// - async 函数不是“整个函数都在后台运行”，它只有遇到 await 才让出控制权。
// - await 后面的代码不是同步的；即使 await 的是一个已经完成的值，也要排微任务。
//   例如 await 1 或 await null，同样会让出当前这一段同步执行。
