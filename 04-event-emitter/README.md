# 04 · EventEmitter：Node 的事件驱动根基

如果你写过 React 的 `addEventListener` 或 element 的 `onClick`，EventEmitter 的 API 你会觉得眼熟。Node 的许多核心 API（例如流、HTTP server、process）使用事件；但不是所有核心类都继承自 EventEmitter。理解它能帮你读懂 Node 的事件驱动 API。

## 核心思想：观察者模式

```js
const { EventEmitter } = require('node:events');
const emitter = new EventEmitter();

emitter.on('data', (chunk) => {});      // 订阅
emitter.emit('data', 'hello');          // 发布：同步调用所有监听器
emitter.once('done', () => {});         // 只触发一次
emitter.off('data', handler);           // 取消订阅（React 里 useEffect cleanup 的思路）
```

关键认知：**`emit` 是同步执行的**。它不是"扔进队列"，而是当场依次调用所有监听器。这解释了很多时序问题。

## 本模块示例

```bash
cd 04-event-emitter/examples
node 01-basic-api.js      # 核心 API 全览
node 02-my-emitter.js    # 手写一个迷你 EventEmitter（约 40 行）
node 03-real-world.js    # 实战：构建一个"任务进度上报器"
```

**02 是本模块的灵魂**：手写一遍，你就真正理解"事件"不是魔法，只是"函数注册表 + 遍历调用"。

## 必须知道的实践点

1. **内存泄漏警告**：同一个事件挂超过 10 个监听器会打印 warning。通常意味着你忘了 `off`——这是 Node 版的"忘记清理 useEffect"。
2. **error 事件是特殊的**：`emitter.emit('error')` 且没有监听器时，Node 会直接抛出并**崩溃进程**。所有 emitter 都必须有 error 监听。
3. **`once` / `off` 依赖函数引用**：匿名函数注册的监听器没法 off，和浏览器一模一样。

## 练习

1. 扩展 `02-my-emitter.js`，增加 `once` 和 `off` 方法。
2. 写一个 `Ticker` 类（继承 EventEmitter），`new Ticker(500)` 后每 500ms 发一次 `tick` 事件，5 秒后发 `end` 事件并停止。用 `once('end')` 让主程序在结束时打印总结。
3. 思考题：如果监听器 A 里调用 `emitter.off('evt', B)`，而 B 排在 A 后面，B 还会执行吗？动手验证（提示：遍历时数组被修改）。
