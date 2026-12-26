# Event Loop 面试速查卡

> 面试前 5 分钟看这个；想真正理解推导过程，回到 [详细讲义](./README.md)。

## 一句话

**JS 主线程一次只执行一个调用栈；同步代码跑到栈空，宿主环境把异步回调排队，事件循环决定下一段代码轮到谁。**

## 一张图（先记简化模型）

```
当前宏任务 / 回调的同步代码
        ↓ 调用栈清空
[Node] nextTick 队列
        ↓
Promise 微任务队列（含 await 恢复；清到空，包括新加的）
        ↓
浏览器：下一个任务 / 可能渲染
Node   ：事件循环继续（I/O、定时器、setImmediate……）
```

## 四条排序规则

1. **同步优先**：同步代码不跑完，任何回调都不能插进来；JS 不抢占正在执行的同步代码。
2. **微任务先于下一个任务**：当前宏任务/回调结束后，先清空微任务队列，才轮到下一个宏任务。
3. **队列是 FIFO，但会动态增长**：执行微任务时新排的微任务也进入本轮，直到队列空。
4. **不同宿主不同**：Node 有 nextTick、setImmediate 和事件循环阶段；浏览器没有这些，Node 没有渲染和 `requestAnimationFrame`。

> 注意：第 2 条说的是“一个任务结束后的检查点”，不是“微任务可以抢占正在运行的任务”。
> 定时器回调里新排的 Promise.then，仍要等这个定时器回调结束后才执行。

## 浏览器 vs Node

| 维度 | 浏览器 | Node.js |
|---|---|---|
| 循环实现 | HTML 规范的 event loop | libuv 实现的事件循环 |
| 任务类型 | task（宏任务），有多个任务源 | 各阶段队列：timers、poll、check 等 |
| 微任务 | Promise.then、queueMicrotask、await 恢复、MutationObserver | Promise.then、queueMicrotask、await 恢复 |
| 额外队列 | 无 | `process.nextTick` 队列（常见回调边界先于 Promise 微任务） |
| setImmediate | 无标准 API | check 阶段 |
| 动画/渲染 | `requestAnimationFrame`，可能渲染 | 无 DOM、无渲染 |
| 进程/线程 | 浏览器进程内有多个线程，JS 在主线程 | JS 主线程 + libuv 线程池 / 操作系统异步 I/O + worker_threads |

严格来说，浏览器的任务并不一定都排在同一条宏任务队列里；面试说“宏任务队列”是简化说法。

## 高频问答

**Q：Promise.then 为什么比 setTimeout(fn, 5) 先执行？**
A：`.then` 的回调是微任务，在当前任务结束后的检查点执行；`setTimeout` 是未来的任务。但“谁先”取决于回调何时被安排、任务何时运行；微任务不是能抢占任何东西的“更快的线程”。

**Q：async 函数是后台执行吗？**
A：不是。async 函数在第一个 `await` 之前同步执行；`await` 把后续代码变成微任务，先让出当前函数。CPU 密集循环放在 async 函数里照样会卡住 JS 主线程。

**Q：`process.nextTick` 和 Promise 微任务有什么区别？**
A：Node 特有的独立队列。常见情况下调用栈清空后先清 nextTick 队列，再清 Promise 微任务队列；它不是 ECMAScript 标准，也不是 Promise 微任务的子类。别把它说成“永远能插队”：调度仍受回调边界影响，且递归滥用会饿死 I/O。

**Q：`setTimeout(fn, 0)` 和 `setImmediate(fn)` 谁先？**
A：主模块顶层不确定，受性能和版本影响；不要依赖。Node 官方经典结论：在 I/O 回调里同时安排两者时，`setImmediate` 先于 `setTimeout(0)`。工程上两者都不该用来表达严格顺序。

**Q：Node 是单线程吗？**
A：JavaScript 代码在一条主线程上执行，但 Node 进程不是“只有一个线程”：I/O 会交给操作系统或 libuv 线程池；CPU 密集任务可用 `worker_threads`，多进程可用 `cluster`。

**Q：微任务会饿死宏任务吗？**
A：会。无限地产生 Promise 微任务或 nextTick，会一直占用检查点，定时器、I/O、渲染都得不到机会；CPU 密集同步代码甚至会直接卡住整个事件循环。

**Q：TS 的类型会影响执行顺序吗？**
A：不会。类型在运行前被擦除。`Promise<T>`、`Awaited<T>`、`.then` 的返回类型只帮助你在编译期检查，事件循环的调度全在运行时。

## 答题模板（先讲结论，再讲场景）

1. **定性**：事件循环不是 ECMAScript 标准的一部分，而是宿主环境协调异步回调的机制；JS 主线程按调用栈执行，同步代码 run-to-completion。
2. **分层**：同步代码 → 微任务（Promise.then、await 恢复、queueMicrotask）→ 下一个宏任务/阶段；Node 还多 nextTick 队列和阶段模型。
3. **对照场景**：浏览器按任务 + 微任务检查点；Node 由 libuv 的阶段构成，还要提 `setImmediate` 和 `nextTick`。
4. **补边界**：setTimeout 不精确、顶层 setImmediate/setTimeout 顺序不保证、微任务可能饿死 I/O、不要靠顺序写业务逻辑。

## 面试前别背的四句话

- ❌“Promise 比 setTimeout 快” → 它们是不同队列，没有速度可比。
- ❌“微任务一定先执行” → 当前任务结束后、下一个任务开始前，才有微任务检查点。
- ❌“nextTick 永远在所有 Promise 前” → 有调度边界和场景前提。
- ❌“Node 是单线程的” → JS 执行是单线程，运行时不是只有一个线程。
