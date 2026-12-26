# 练习答案与逐步解释

> 先做 [exercises](./exercises) 里的题，再对照这里。  
> 这些答案按 Node 20+ 的常见行为编写；涉及顶层 `setTimeout` / `setImmediate` 的位置不要求你背顺序。

## 练习 1：`01-warm-up.js`

**输出**

```
1
6
3
5
4
2
```

**逐步推演**

1. 同步代码依次打印 `1`，注册 `setTimeout`，注册两个微任务（先 `.then`，后 `queueMicrotask`），打印 `6`。
2. 同步结束，微任务队列是：`[then 回调, queueMicrotask 回调]`。
3. 执行 then 回调，打印 `3`，并在其中新排一个微任务 `4`。队列变成 `[queueMicrotask 回调, 新微任务 4]`。
4. 执行 queueMicrotask 回调，打印 `5`。队列剩 `[微任务 4]`。
5. 执行新微任务，打印 `4`。微任务队列清空。
6. 这时才轮到定时器，打印 `2`。

**易错点**：`4` 是在 `3` 执行时才加入的，但它仍排在所有宏任务之前；它排在已经先入队的 `5` 后面，而不是插到 `5` 前面。

---

## 练习 2：`02-await.js`

**输出**

```
script start
A: 同步部分
B: 同步部分
script end
A: await 之后
then 1
B: await 之后
timeout
```

**逐步推演**

1. 打印 `script start`。
2. 调用 `task('A')`：同步打印 `A: 同步部分`，遇到 `await null`，暂停 `A`，把“继续执行 A”排入微任务队列。
3. 执行 `Promise.resolve().then(...)`，把 `then 1` 排入微任务队列。此时队列：`[A 续, then 1]`。
4. 调用 `task('B')`：同步打印 `B: 同步部分`，遇到 `await null`，把 B 的续体排入队列。此时：`[A 续, then 1, B 续]`。
5. 注册定时器（之后才执行），打印 `script end`。
6. 清空微任务，按入队顺序打印 `A: await 之后`、`then 1`、`B: await 之后`。
7. 最后执行定时器，打印 `timeout`。

**关键点**

- `await null` 也会让出当前函数，续体走微任务，并不是“值已经准备好了就同步往下走”。
- `await` 的续体和 `.then` 回调在同一类微任务队列里，顺序看谁先入队，不存在“await 一定比 then 快”这种规则。

---

## 练习 3：`03-node-io.js`

**输出**

```
I/O 回调开始
I/O 回调同步结束
nextTick
Promise
setImmediate
setTimeout
```

**逐步推演**

1. `fs.readFile` 是异步 I/O，它的回调稍后在事件循环里执行。
2. 进入 I/O 回调后，先同步打印开始/结束两行，并安排了四个将来执行的回调。
3. 这个回调返回、调用栈清空后，Node 先处理 nextTick 队列，打印 `nextTick`。
4. 再处理 Promise 微任务队列，打印 `Promise`。
5. 接下来进入 check 阶段，执行 `setImmediate` 回调，打印 `setImmediate`。
6. 定时器要到后面的 timers 阶段再处理，打印 `setTimeout`。

**关键点**

- 这是 Node 里“I/O 回调内部”的经典顺序：`nextTick` → Promise 微任务 → `setImmediate` → `setTimeout(0)`。
- 题目故意把 `setImmediate` 和 `setTimeout` 放在 I/O 回调里，才有这个稳定结论；放到主模块顶层就不能这么答。
- Node 20 之后定时器内部调度有变化，具体项目里以当前版本实测为准；但面试里这个经典顺序仍是常见考点，同时你要能补上“不要依赖顶层顺序”的边界。

---

## 额外自测

1. 不看讲义，用自己的话解释：为什么 `Promise.resolve().then(fn)` 里的 `fn` 不会在 `.then()` 调用那一行立刻执行？
2. 写一个只有 5 行的小实验：证明一个微任务里新排的微任务，仍在本轮微任务检查点里执行。
3. 在 Express 的一个请求处理函数里写 `while (true) {}`，其他请求还能被响应吗？为什么？做定时器、微任务、I/O 回调会发生什么？
4. 如果 `nextTick` 无限递归，和“CPU 密集的 `while` 循环”哪个更隐蔽？分别怎样解决？

第 3 题提示：参考模块 [03 的阻塞示例](../../03-event-loop-async/examples/04-blocking-demo.js) 和本文 `examples/06-starvation.js`。  
更多口述练习见 [cheatsheet.md](./cheatsheet.md) 的“答题模板”。
