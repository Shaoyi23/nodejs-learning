# 03 · 事件循环与异步模型（Node 的心脏）

这是整个 Node 学习里**最重要**的一个模块。你在浏览器里也听过事件循环，但 Node 的事件循环多了几个阶段（特别是 poll 和 check），面试必考。

## 为什么需要事件循环

Node 是单线程执行 JS 的，但服务器要做的事大部分是等 I/O（等数据库、等磁盘、等网络）。事件循环的思路：**遇到 I/O 就注册回调、立刻继续执行后面的代码，I/O 完成后由事件循环把回调捞回来执行**。这样单线程也能同时"处理"成千上万个连接。

## 六个阶段（精简版）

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
        ↑ 每进入一个阶段之前，先把【微任务队列】清空：
          1. process.nextTick 队列（Node 独有，优先级最高）
          2. Promise.then 的回调
```

## 必须刻进脑子的优先级

```
同步代码
  → process.nextTick（Node 独有）
  → Promise.then / await 后面的代码（微任务）
  → setTimeout / setImmediate（宏任务，timers/check 阶段）
  → I/O 回调（poll 阶段）
```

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
2. Node 的微任务清空时机**比浏览器更激进**：每个阶段切换之间都会清空（Node 11 之后和浏览器对齐了，每个宏任务之间清空微任务）。
3. `process.nextTick` 浏览器没有，它的优先级**高于 Promise 微任务**，滥用会"饿死"I/O。

## 练习

1. 不运行，手写 `01-execution-order.js` 的输出顺序，再对答案。错了就把 6 个示例全部重跑一遍。
2. 写代码验证：`await something` 之后的内容，和 `Promise.then` 在同一个微任务优先级（提示：console.log 插旗法）。
3. 思考题：一个 Express 请求处理函数里写了 `while(true) {}`，这台服务器还能响应其他请求吗？为什么？（答案在 04 示例里）
