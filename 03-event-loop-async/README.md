# 03 · 事件循环与异步模型（Node 的心脏）

这是整个 Node 学习里**最重要**的一个模块。你在浏览器里也听过事件循环，但 Node 的事件循环多了几个阶段（特别是 poll 和 check），面试必考。

## 为什么需要事件循环

Node 是单线程执行 JS 的，但服务器要做的事大部分是等 I/O（等数据库、等磁盘、等网络）。事件循环的思路：**遇到 I/O 就注册回调、立刻继续执行后面的代码，I/O 完成后由事件循环把回调捞回来执行**。这样单线程也能同时"处理"成千上万个连接。

## 事件循环阶段（概念图）

```
   ┌───────────────────────────┐
┌─▶│        timers              │  setTimeout / setInterval 的回调
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │  一些系统级回调（如 TCP 错误）
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │        poll ⭐             │  取出新的 I/O 事件，执行 I/O 回调
│  │        （停留最久的地方）    │  （fetch 到的数据、fs 读到的文件…）
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │        check ⭐            │  setImmediate 的回调（Node 独有）
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │        close callbacks     │  关闭事件的回调（socket.on('close')）
│  └─────────────┬─────────────┘
└────────────────┘
        ↑ Node 会在 JS 回调边界处理 nextTick 与 Promise 微任务；
          不要将其理解成“每个阶段入口必按一张固定队列表清空”。
```

## 先掌握这些可依赖的规则

```
同步代码
  → 当前回调结束后处理 nextTick 与 Promise 微任务（常见顶层场景中 nextTick 先）
  → 后续事件循环阶段中的计时器、I/O、setImmediate 等回调
```

这不是所有回调之间的全局排序表。`setTimeout(fn, 0)` 与 `setImmediate(fn)` 在脚本顶层的先后不应依赖；在 I/O 回调里安排时，通常先执行 `setImmediate`。Node 20 / libuv 1.45 调整了 timers 的运行时机，因此请运行示例观察当前版本，不要背过度简化的顺序口诀。

## 本模块示例

```bash
cd 03-event-loop-async/examples
node 01-execution-order.js    # 综合排序题：先自己猜输出，再运行验证
node 02-nexttick-vs-promise.js
node 03-setimmediate-vs-settimeout.js
node 04-blocking-demo.js      # 亲手体会"阻塞事件循环"是什么感觉
node 05-unhandled-rejection.js
node 06-async-patterns.js     # 并发控制：Promise.all / allSettled / 手写限流
```

**重点玩 04**：把第一个循环次数从 5e6 改成 5e9，观察"服务器假死"。这就是为什么 Node 里有 `JSON.parse` 大文件会卡、CPU 密集任务要丢给 worker（模块 09）。

## 和浏览器的差异（纠正你的已有认知）

1. 浏览器事件循环是按 HTML 标准实现的（一个宏任务队列），Node 的是 libuv 实现的（多个阶段），`setImmediate` 是 Node 独有。
2. Node 同时有 `process.nextTick` 队列与 V8 Promise 微任务；它们的处理时机与浏览器任务模型并不完全相同。
3. `process.nextTick` 浏览器没有；在常见顶层场景中它先于 Promise 微任务运行。递归滥用可能让 I/O 长期得不到机会。

## 练习

1. 不运行，手写 `01-execution-order.js` 的输出顺序，再对答案。错了就把 6 个示例全部重跑一遍。
2. 写代码验证：`await something` 之后的内容，和 `Promise.then` 在同一个微任务优先级（提示：console.log 插旗法）。
3. 思考题：一个 Express 请求处理函数里写了 `while(true) {}`，这台服务器还能响应其他请求吗？为什么？（答案在 04 示例里）
