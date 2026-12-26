# JS/TS 面试专项 01 · 事件循环（Event Loop）

> **目标**：从“只会用 async/await”到“面试官给一段混合代码，你能一步步推演出顺序，并能讲清浏览器与 Node 的差异”。
>
> **适合**：JavaScript 基础语法没问题、写过 Promise，但事件循环靠背口诀的人。全程按初学者节奏写，遇到没见过的 API 先看注释，不要求背 API 细节。
>
> **预计**：2~3 小时（含运行示例和做题）。第一遍读不懂 Node 的 nextTick 细节没关系，先把前面的模型吃透。

配套材料：

- [examples](./examples)：6 个按难度递进的可运行示例
- [exercises](./exercises)：3 道先预测再验证的输出题
- [solutions.md](./solutions.md)：练习答案与逐步推演
- [cheatsheet.md](./cheatsheet.md)：面试前速查卡
- [typescript](./typescript/01-types-vs-runtime.ts)：类型擦除与 async 类型的加餐

学习建议：**每看到一个“先猜一下”，先真的停下来写答案，再往下看**。看懂输出很容易，能独立推出来才算会。

推荐节奏（不要一口气读完）：

1. **第一遍（约 60~90 分钟）**：读第 0~3 节，跑 examples 01~03，先建立“同步 → 微任务 → 宏任务”的主模型；
2. **第二遍（约 60 分钟）**：读第 4~6 节，跑 examples 04~06，再理解 Node 阶段、nextTick、setImmediate；
3. **第三遍（约 30~60 分钟）**：看第 7~10 节，做 3 道练习，最后用 cheatsheet 自测口述。

---

## 0. 先建立整体直觉：一家只有一个服务员的奶茶店

先不急着看阶段图，想象一家奶茶店：

- **服务员只有一位**：他一次只能服务一桌，这就是执行 JS 的主线程。
- **一桌客人点单、确认需求**：必须当场做完，才能招待下一桌。这像一段**同步代码**，一旦开始就要执行到调用栈清空。
- **做奶茶要等机器/后厨**：服务员不会站在机器前干等，他把单子交出去，继续接待下一桌。这是**异步 I/O**。
- **取餐铃响**：后厨把“做好了”的通知放进待办区。这个待办区就是**回调队列**。
- **店长规定的叫号规则**：先叫哪类单、后叫哪类单，就是**事件循环**。
- **加急单**：如果有一类“必须马上处理”的单子，服务员会在接待下一桌普通客人之前先清掉它们。这就是**微任务**。
- **Node 的“特急单”**：`process.nextTick` 又排在普通 Promise 微任务之前；但它是 Node 特有的规则，而且也不是毫无边界地插队。

这个比喻只帮你建立直觉，真实引擎里比“几个队列”更细。接下来我们一层一层加细节：

```
① 调用栈：同步代码一口气跑完
② 宏任务 / 微任务：异步回调分优先级
③ async/await：await 之后的代码去了哪里
④ Node 事件循环：阶段 + nextTick + setImmediate
⑤ 浏览器 vs Node：同一套 Promise，不同的宿主
⑥ TS 视角：类型不影响调度
```

### 先记住三句话

1. **JS 的主线程一次只执行一段同步代码**；当前代码没跑完，其他 JS 回调不能抢占它。
2. **当前同步代码跑完、调用栈清空后，先清空微任务，再轮到下一个宏任务/事件循环阶段。**
3. **事件循环不是 ECMAScript 语言标准的一部分**，而是浏览器、Node 这些宿主环境提供的调度机制。所以浏览器和 Node 的规则有不小差异。

---

## 1. 第一层：调用栈与回调，为什么同步代码先跑完

先看一个最小例子：

```js
console.log('A');

setTimeout(() => {
  console.log('C');
}, 0);

console.log('B');
```

**先猜输出。** 不是 `A C B`。

```
A
B
C
```

为什么不是 `A C B`？因为调用 `setTimeout` 的这一刻，它只是**登记**了一个“0 毫秒后希望执行”的回调，然后立刻返回。JS 不会停在这里等 0 毫秒，它继续把当前脚本剩下的同步代码执行完。

这里有两个角色：

| 角色 | 做什么 |
|---|---|
| 调用栈（call stack） | 记录当前正在执行的函数；函数进入时压栈，返回时出栈 |
| 回调 | 一个普通函数，只是不由你直接调用，而是由宿主在合适的时机调用 |

`setTimeout` 回调不会打断当前正在执行的 JS。即使它的时间已经到了，它也只能等当前同步代码执行完、调用栈空了，再由事件循环安排。

### 1.1 “0 毫秒”不是“立刻”

`setTimeout(fn, 0)` 的含义是“尽快安排执行”，不是“在下一行代码之前执行”。实际至少有这些延迟：

- Node/浏览器对过小的延迟会做钳制（通常至少约 1ms；浏览器里嵌套定时器还可能更长）；
- 当前同步代码如果很忙，定时器只能排队等；
- 事件循环里其他回调也会占用时间。

所以下面这段代码里，`C` 会在 `B` 之后、且大约 300ms 之后才打印：

```js
setTimeout(() => console.log('C'), 0);

const end = Date.now() + 300;
while (Date.now() < end) {
  // 故意空转，模拟一段耗时 300ms 的同步代码
}

console.log('B');
```

**同步代码不会被打断**，这就是常说的 **run-to-completion（运行到完成）**。这也是为什么 CPU 密集循环会让一个 Node 服务“假死”：它不是在慢慢变慢，而是主线程被占住，连定时器和 I/O 回调都没有机会执行。想看真实效果可以跑 [03 的阻塞示例](../../03-event-loop-async/examples/04-blocking-demo.js)；注意当前工作区里这个示例的循环次数已被调到 `5e9`，会卡很久，运行前先改回 `5e6`。

> 小检查：一个 `setTimeout(fn, 0)` 回调如果内部又 `console.log`，它会在注册它的那行代码之后立刻执行吗？
> 不会。它最早也要等当前调用栈清空。

---

## 2. 第二层：宏任务与微任务

### 2.1 两种回调，两套队列

在浏览器里，异步回调大致分两类：

| 类型 | 常见来源 | 什么时候执行 |
|---|---|---|
| 宏任务 / task | `<script>` 脚本执行、`setTimeout`、`setInterval`、用户事件（点击）、网络回调等 | 事件循环每次取一个任务执行 |
| 微任务 / microtask | `Promise.then/catch/finally` 的回调、`await` 之后的续体、`queueMicrotask`、`MutationObserver` | 当前任务结束、调用栈清空后，**清空整个微任务队列** |

注意 Promise 的两个部分：

```js
console.log('A');

new Promise((resolve) => {
  console.log('B'); // 执行器是同步的！
  resolve();
}).then(() => {
  console.log('C'); // 这个回调才是微任务
});

console.log('D');
```

输出是 `A B D C`。**创建 Promise 时，执行器函数是同步执行的**；真正被推迟的是 `.then` 注册的回调。

### 2.2 简化后的浏览器事件循环

```js
while (true) {
  const task = takeOneTask(); // 有任务就取一个
  if (task) run(task);        // 同步执行到调用栈清空

  drainMicrotaskQueue();      // 执行微任务，直到队列为空（包括执行过程中新加入的）

  if (browserWantsToRender()) {
    updateRendering();        // 可能重新计算样式、布局、绘制
  }
}
```

这是帮助记忆的简化版本，但已经抓住了面试要考的主干：

- **一次只取一个宏任务**；
- 当前宏任务跑完后，**微任务队列清空**；
- 微任务清空后，浏览器才有机会渲染；
- 然后才进入下一个宏任务。

还有两个重要细节：

1. **执行微任务时新产生的微任务，也会在本轮执行。** 不是只执行“当时队列里原有的那几个”。
2. **微任务不能抢占当前正在运行的代码。** 它们只能在一个任务/回调结束后的检查点执行。定时器回调里新排的 Promise 回调，不会跑到这个定时器回调的前面。

### 2.3 例 01：同步 → 微任务 → 定时器

运行 [examples/01-basic-order.js](./examples/01-basic-order.js)：

```js
console.log('1 同步：脚本开始');

setTimeout(() => {
  console.log('5 定时器回调（等事件循环安排）');
}, 0);

Promise.resolve().then(() => {
  console.log('3 Promise.then（微任务）');
});

queueMicrotask(() => {
  console.log('4 queueMicrotask（微任务）');
});

console.log('2 同步：脚本结束');
```

**先预测再往下看。**

```
1 同步：脚本开始
2 同步：脚本结束
3 Promise.then（微任务）
4 queueMicrotask（微任务）
5 定时器回调（等事件循环安排）
```

为什么微任务排在定时器前面？不是因为“Promise 的速度比 setTimeout 快”，而是因为：

- 同步代码结束后，事件循环先做**微任务检查点**；
- `Promise.then` 和 `queueMicrotask` 都在这个检查点里被处理；
- 定时器回调是下一个宏任务（在 Node 里属于后续事件循环阶段），要等微任务清空后才轮到。

所以“Promise 比 setTimeout 先”这种说法太粗糙了，准确的层次是：**Promise 回调是微任务，在当前同步任务结束后执行；setTimeout 回调是一个未来的任务。**

### 2.4 例 02：微任务队列会被“清空”

运行 [examples/02-microtask-queue.js](./examples/02-microtask-queue.js)：

```js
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
```

**先写下你的顺序。** 正确输出：

```
sync start
sync end
microtask A
microtask B
microtask C（A 执行时新加入）
timeout（要等微任务全部清空）
```

队列视角：

```
同步代码结束：微任务队列 = [A, B]
执行 A -> 打印 A，同时把 C 放进队尾：队列 = [B, C]
执行 B -> 打印 B：队列 = [C]
执行 C -> 打印 C：队列 = []
微任务清空 -> 才轮到 timeout
```

注意 `C` 是在 `A` 执行时才加入的，为什么还能排在 `timeout` 之前？因为事件循环会持续清空微任务队列，直到它为空；**微任务执行过程中新排入的微任务仍属于本轮清理**。

> 反过来说：如果微任务里无限地再排微任务，事件循环就永远走不到下一个宏任务。这就是“微任务饥饿”，后面 Node 的 `06-starvation.js` 会演示。

### 2.5 你此时应该能回答

- `Promise.then` 的回调是什么时候执行的？（微任务检查点，不是 `.then` 那一行同步执行）
- 为什么同步代码里的 `while` 循环会阻塞一切？
- 微任务队列是只执行一个，还是清空？（清空）
- 任务里新排的微任务，能插到这个任务前面吗？（不能，只能在本任务结束后执行）

---

## 3. 第三层：async/await，await 之后去了哪里

`async/await` 是 Promise 的语法糖，但它很容易让人误以为“await 后面的代码像新线程一样在后台跑”。准确的理解是：

- `async` 函数被调用时，**同步执行到第一个 `await`**；
- 遇到 `await`，当前 async 函数暂停，后面的代码作为微任务等待恢复；
- 调用方不会被挂起，会继续执行后面的代码；
- async 函数返回一个 Promise。

运行 [examples/03-async-await.js](./examples/03-async-await.js)：

```js
console.log('1 同步：点单');

setTimeout(() => {
  console.log('5 定时器回调');
}, 0);

async function makeTea() {
  console.log('2 async 函数同步部分：开始做茶');
  await Promise.resolve();
  console.log('4 await 之后：茶好了（作为微任务继续）');
}

makeTea();
console.log('3 同步：接待下一位');
```

输出：

```
1 同步：点单
2 async 函数同步部分：开始做茶
3 同步：接待下一位
4 await 之后：茶好了（作为微任务继续）
5 定时器回调
```

执行过程拆解：

1. 打印 `1`，注册定时器。
2. 调用 `makeTea()`：打印 `2`，遇到 `await`，把“后续代码”排入微任务队列，`makeTea()` 立刻返回一个 Promise。
3. 主线程继续，打印 `3`。
4. 同步代码结束，清空微任务：打印 `4`。
5. 微任务清空后，才执行定时器：打印 `5`。

### 3.1 await 之后一定是微任务吗？

是的。`await` 会暂停当前 async 函数，等 Promise 结果可用后，把“恢复执行”安排为微任务。即使 Promise 早就完成了，**await 也会让出当前执行**：

```js
console.log('A');

async function f() {
  console.log('B');
  await null; // 已经不用等了，仍然会暂停
  console.log('C');
}

f();
console.log('D');
```

输出 `A B D C`。`await null` 的续体也是微任务。

### 3.2 async 不是“后台线程”

`async` 不会开启新线程，不会自动让你的 CPU 计算不阻塞。比如：

```js
async function heavy() {
  let sum = 0;
  for (let i = 0; i < 5e9; i++) {
    sum += i;
  }
  return sum;
}
```

调用 `heavy()` 后，循环仍然在主线程上同步执行；`await heavy()` 也不会让别的请求在这期间插进来。要处理真正的 CPU 密集任务，需要拆分成小段并用 `setImmediate` / `setTimeout` 让出，或者交给 `worker_threads` / 子进程。

### 3.3 await 和 .then 谁先执行？

它们排进的是同一类微任务队列，**谁先入队谁先执行**，没有“await 一定先”或“.then 一定先”的规则。这个坑放在练习 [02-await.js](./exercises/02-await.js) 里：先自己预测，再看答案。

### 3.4 一个容易忽略的性能点

`for (const item of items) { await handle(item); }` 看起来是并发处理，实际是**串行等待**：上一个 `await` 完成才发下一个请求。想并发时，才考虑 `Promise.all` 或控制并发数的写法（可回顾 [03 模块的 06-async-patterns.js](../../03-event-loop-async/examples/06-async-patterns.js)）。

---

## 4. 第四层：Node 的事件循环，为什么有阶段

浏览器是“任务 + 微任务检查点”，而 Node 基于 libuv，把不同来源的异步回调分进了不同阶段。面试里如果只答“宏任务、微任务”，会漏掉 Node 的特色。

### 4.1 简化阶段图

```
   ┌───────────────────────────┐
┌─▶│         timers            │  setTimeout / setInterval 到达阈值后的回调
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │     pending callbacks     │  部分系统级 I/O 回调（如某些 TCP 错误）
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │       idle, prepare       │  Node/libuv 内部使用
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐      ┌───────────────┐
│  │           poll ⭐          │◀─────│  新的 I/O 事件  │
│  └─────────────┬─────────────┘      └───────────────┘
│  ┌─────────────┴─────────────┐
│  │           check ⭐         │  setImmediate 的回调
│  └─────────────┬─────────────┘
│  ┌─────────────┴─────────────┐
│  │      close callbacks      │  socket.on('close') 等关闭回调
│  └─────────────┬─────────────┘
└────────────────┘
```

每个阶段有自己的回调队列。一般进入某个阶段后，会执行该阶段队列中的回调，直到队列空或达到系统相关上限，再进入下一阶段。**不是每个阶段只执行一个回调。**

| 阶段 | 一句话理解 | 例子 |
|---|---|---|
| timers | 到期的定时器 | `setTimeout`、`setInterval` |
| pending callbacks | 上一轮推迟的一些系统级回调 | 某些 TCP 错误 |
| idle, prepare | 内部准备，业务代码基本接触不到 | libuv 内部 |
| poll ⭐ | 等 I/O、取 I/O 事件并执行回调 | 读文件完成、网络数据到达 |
| check ⭐ | poll 之后执行立即回调 | `setImmediate` |
| close callbacks | 连接关闭等清理回调 | `socket.on('close')` |

面试常考的三个重点：

1. **poll 是最重要的阶段**：等待 I/O 时它可以阻塞在这里；有新 I/O 就执行回调。
2. **check 是 setImmediate 的回调运行的地方**。
3. **定时器回调不是“精确闹钟”**：`setTimeout(fn, 100)` 只表示 100ms 后“可以”执行，实际会被前面的回调拖延。

### 4.2 顶层脚本、阶段与调用栈

当你运行 `node app.js`：

1. Node 初始化事件循环；
2. 执行你的主模块（同步代码，可能注册定时器、发起 I/O、排 nextTick / Promise）；
3. 主模块执行完，处理 nextTick / 微任务；
4. 进入事件循环各阶段，取回调执行。

每个回调也是一个“同步执行”的单位；回调之间会处理 nextTick 和 Promise 微任务。这也是为什么“同步代码 → 微任务 → 下一个阶段的回调”这条主线在 Node 里仍然成立。

> **面试进阶 · 版本差异（初学可先跳过）**
>
> 上面的阶段图沿用 Node 官方文档的简化图，把 timers 画在最前面。Node 官方文档同时说明：从 libuv 1.45.0（Node.js 20）起，每轮迭代里定时器是在 poll 之后运行的；为了向后兼容，进入事件循环前还会先跑一轮定时器。这就是为什么 `setTimeout(0)` 和 `setImmediate` 在顶层的先后不能背死。
>
> 面试建议：阶段名称和职责要会说，具体的 `setTimeout(0)` / `setImmediate` 顺序要带上“场景 + 版本”意识。工程上绝不要依赖它们表达业务顺序。

### 4.3 Node 什么时候退出？

如果事件循环里没有待处理的定时器、I/O 或其他活跃的 handle/request，进程就会退出。一个监听中的 HTTP 服务器之所以能一直运行，是因为监听 socket 让事件循环一直有事可等；而一个 `setTimeout` 一旦执行完且没有其他任务，进程就会结束。

---

## 5. 第五层：Node 的两个特殊角色

### 5.1 process.nextTick：Node 的“特急队列”

运行 [examples/04-nexttick.js](./examples/04-nexttick.js)：

```js
console.log('sync start');

process.nextTick(() => {
  console.log('nextTick 1');
  process.nextTick(() => {
    console.log('nextTick 2（在 nextTick 里新加入）');
  });
});

Promise.resolve().then(() => console.log('Promise.then 1'));
Promise.resolve().then(() => console.log('Promise.then 2'));

console.log('sync end');
```

**先预测。** 输出：

```
sync start
sync end
nextTick 1
nextTick 2（在 nextTick 里新加入）
Promise.then 1
Promise.then 2
```

解释：

- Node 在调用栈清空后会**先处理 nextTick 队列**，再处理 V8 的 Promise 微任务队列；
- nextTick 队列也会清到空，所以 `nextTick 1` 里新排的 `nextTick 2` 仍然在 Promise 前；
- 主模块同步代码里，常见顺序可以记成：

```
同步代码 → nextTick 队列 → Promise 微任务队列 → 后续事件循环阶段
```

**但别把它背成万能口诀**：这里说的是主模块顶层结束后的典型顺序。`process.nextTick` 是 Node 特有的独立队列，不是 ECMAScript 标准的一部分，浏览器没有；它也不是 Promise 微任务的子类。更准确的说法是：

> 在常见的回调边界，Node 会先清 nextTick 队列，再清 Promise 微任务队列。

在较新的 Node 中实测，如果一个 nextTick 是在一个 Promise.then 回调**内部**才被安排的，它会在这一批已排队的 Promise 回调之后执行，并不会插队到前面。面试时与其背“nextTick 永远第一”，不如说出“队列 + 回调边界”这个原因。

### 5.2 setImmediate 与 setTimeout(0)

运行 [examples/05-setimmediate-vs-timeout.js](./examples/05-setimmediate-vs-timeout.js)。**先猜两个场景的顺序。** 典型输出（多跑几次，主模块部分可能变）：

```
--- ① 主模块顶层：顺序不保证 ---
顶层 setImmediate
顶层 setTimeout(0)
--- ② I/O 回调内部：经典顺序 ---
I/O 回调同步部分开始
I/O 回调同步部分结束
I/O 里的 setImmediate
I/O 里的 setTimeout(0)
```

两点结论：

1. **主模块顶层**：`setImmediate` 和 `setTimeout(0)` 谁先不保证。它取决于进入事件循环时定时器是否已到期、进程性能、Node 版本等。多次运行甚至能看到两种顺序。
2. **I/O 回调内部**：Node 官方文档的经典结论是 `setImmediate` 先。因为 I/O 回调结束后，接下来是 check 阶段，再往后才是下一轮的 timers。

面试答题建议：

- 先说“顶层不保证”；
- 再说“I/O 回调里官方经典示例是 setImmediate 先”；
- 最后补一句“工程上不要依赖这两个 API 的先后，Node 20 的定时器调度也有调整，具体以当前版本实测为准”。

这几个 API 的定位不同：

- `process.nextTick` / `queueMicrotask`：在当前操作之后尽快收尾；
- `setImmediate`：在 poll 之后、check 阶段尽快执行；
- `setTimeout`：至少等一段时间；它不是一个精确调度器。

`setImmediate` 是 Node 特有 API，浏览器没有标准实现。浏览器对应的是任务、微任务和 `requestAnimationFrame` 等机制。

### 5.3 为什么 nextTick / 微任务危险？

示例 [examples/06-starvation.js](./examples/06-starvation.js) 用有限次数演示：

```js
console.log('start');

const t0 = Date.now();
const LIMIT = 100_000;
let count = 0;

function tick() {
  count += 1;
  if (count < LIMIT) {
    process.nextTick(tick);
  } else {
    console.log(`nextTick 链结束：执行了 ${count} 次，约 ${Date.now() - t0}ms`);
  }
}

setTimeout(() => console.log(`setTimeout 终于执行：约 ${Date.now() - t0}ms`), 0);
setImmediate(() => console.log(`setImmediate 终于执行：约 ${Date.now() - t0}ms`));
Promise.resolve().then(() => console.log(`Promise.then 终于执行：约 ${Date.now() - t0}ms`));

process.nextTick(tick);
```

实测顺序（毫秒数会变）：

```
start
nextTick 链结束：执行了 100000 次，约 12ms
Promise.then 终于执行：约 13ms
setTimeout 终于执行：约 13ms
setImmediate 终于执行：约 13ms
```

nextTick 的回调不断把新的 nextTick 放进队列，Node 要清空队列才会处理 Promise，再往后才是定时器和 setImmediate。**如果这是无限递归，定时器、I/O 回调、甚至进程退出都会被无限拖延。**

同理：

- Promise 微任务无限递归，也会使当前检查点永远清不完；
- 真正更常见、更致命的，是一个几十亿次的 `while` / 超大同步计算，它直接卡住主线程；
- 微任务饥饿和 CPU 阻塞都会表现为“服务没响应”，但原因不同：前者是队列一直不清空，后者是主线程根本没回到事件循环。

### 5.4 这张阶段图不是全部

- `process.nextTick` 不属于事件循环的任何阶段；
- Promise 微任务也不属于某个阶段，它们是在回调边界被处理的；
- Node 主线程之外还有 libuv 线程池和操作系统异步 I/O，它们负责真正干活，完成后把通知交回事件循环。

---

## 6. 浏览器 vs Node：同一套 Promise，不同的宿主

| 维度 | 浏览器 | Node.js |
|---|---|---|
| 循环实现 | HTML 规范中的事件循环 | libuv 实现的事件循环 |
| 调度单位 | task（宏任务），有多个任务源 | 各阶段队列：timers、poll、check 等 |
| 微任务 | `Promise.then`、`queueMicrotask`、`await` 恢复、`MutationObserver` | `Promise.then`、`queueMicrotask`、`await` 恢复 |
| Node 特有 | 无 | `process.nextTick`、`setImmediate`、事件循环阶段 |
| 动画 | `requestAnimationFrame`，每帧绘制前执行 | 无 DOM、无渲染、无 rAF |
| 渲染时机 | 任务和微任务之后，浏览器决定是否渲染 | 不渲染页面 |
| I/O | 用户事件、网络、定时器等任务 | 文件、网络、子进程等，通过阶段和线程池处理 |
| 线程 | JS 在主线程；浏览器还有其他线程 | JS 主线程；I/O 用 OS / libuv 线程池；CPU 密集任务可用 worker_threads |

两个容易说错的点：

1. **浏览器不是只有一条“宏任务队列”。** 规范里有多个任务队列（按任务源划分），浏览器可以选择接下来执行哪个。面试里说“宏任务队列”作为简化说法可以，但被追问时要知道这个区别。
2. **“Node 是单线程的”只对 JS 执行这一面成立。** 你的 JS 回调确实在单一线程上跑；但进程里的 libuv 线程池、操作系统线程、worker_threads 都不是这条主线程。`fs.readFile` 不会因为 JS 主线程在忙而停止读文件，但它的**回调**只能等主线程空闲才能执行。

此外，浏览器可能每轮任务后渲染，但**渲染频率由浏览器决定**，不是每次事件循环都渲染。长时间占用主线程或微任务队列过长，都会让页面掉帧。

---

## 7. 面试怎么答

### 7.1 30 秒版本

> 事件循环是宿主环境协调异步回调的机制，不是 ECMAScript 标准的一部分。JS 主线程一次只能执行一个调用栈，同步代码会运行到完成；异步操作由浏览器或 Node 的运行时交给别的线程/操作系统处理，完成后把回调放入队列。浏览器中，每执行完一个任务，会先清空微任务队列，再考虑渲染和下一个任务；Promise 回调、`await` 之后的续体、`queueMicrotask` 都是微任务。Node 用 libuv 实现事件循环，有 timers、poll、check 等阶段，还多了一个 nextTick 队列和 `setImmediate`。常见回调边界上，Node 先清 nextTick，再清 Promise 微任务；nextTick 和微任务如果无限产生，会饿死 I/O 和定时器。

这只是一个“及格回答”。面试官通常还会追问代码输出和细节，所以下面是答题步骤。

### 7.2 拿到输出题的步骤

1. **先把代码分成三层**：同步代码、微任务（Promise.then / await 恢复 / queueMicrotask）、宏任务或阶段回调（setTimeout / I/O / setImmediate）。
2. **按书写顺序走同步代码**，遇到注册回调先记下，不要立刻执行它。
3. **同步代码结束，先清微任务**；边清边记录新加入的微任务。
4. **再按 Node 阶段或浏览器任务取下一个回调**。如果题目里同时出现顶层 `setTimeout(0)` 和 `setImmediate`，要指出顺序不确定，不要硬猜。
5. **最后用一句话解释原因**，而不是只报答案。

### 7.3 高频追问

- **Promise 为什么比 setTimeout 先？** → 微任务 vs 未来任务；不是速度问题。
- **async 函数是后台执行吗？** → 不是；到第一个 `await` 前同步，之后是微任务恢复。
- **nextTick 和 Promise 微任务？** → Node 特有队列；常见边界先处理；不是标准、不能滥用、不要背成永远插队。
- **setImmediate 和 setTimeout(0)？** → 顶层不保证；I/O 回调里经典结论是 setImmediate 先；工程上不依赖。
- **Node 是单线程吗？** → JS 执行单线程，运行时不是；I/O 用 OS/libuv 线程池，CPU 密集用 worker_threads。
- **微任务会阻塞渲染吗？** → 会；检查点清不完，浏览器就轮不到渲染。
- **为什么 CPU 密集会卡？** → 主线程被占用，所有回调、微任务、渲染都排队。
- **TS 类型会影响顺序吗？** → 不会；类型被擦除，事件循环是运行时行为。

完整速查见 [cheatsheet.md](./cheatsheet.md)。

---

## 8. TS 视角：类型层发生了什么

事件循环本身是 JavaScript 运行时知识，**TypeScript 类型不参与调度**。但面试里可以把两者结合起来问，尤其是 `async` 的返回类型和 `await` 的类型。

```ts
type User = { id: number; name: string };

async function loadUser(): Promise<User> {
  return { id: 1, name: 'Ada' };
}

async function main(): Promise<void> {
  // await 的类型是 Awaited<Promise<User>>，即 User
  const user: User = await loadUser();

  // then 回调返回 string，所以 then 返回一个新的 Promise<string>
  const label: Promise<string> = Promise.resolve(user.id).then(
    (id: number) => `user-${id}`,
  );

  console.log(await label);
}
```

要点：

- `async` 函数的返回值总是被包成一个 Promise；`return` 写的是 `User`，调用方拿到的是 `Promise<User>`。
- `await` 得到的是 `Awaited<T>`（TS 4.5+ 内置工具类型），会把 Promise 类型展开。
- `.then` 不是“给原 Promise 打个标记”，而是返回一个新的 Promise，其类型由回调返回值决定。
- 类型标注会在运行时被擦除。**`Promise<number>` 不会让回调变同步，`await` 的类型也不会改变调度顺序。**

跨端写定时器时一个常见 TS 坑：

```ts
// 浏览器里 setTimeout 返回 number；Node 的 @types/node 里返回 NodeJS.Timeout
const timer: ReturnType<typeof setTimeout> = setTimeout(() => {}, 0);
clearTimeout(timer);
```

用 `ReturnType<typeof setTimeout>` 表示“当前环境的 setTimeout 返回类型”，比硬写 `number` 或 `NodeJS.Timeout` 更通用。

想运行可执行的 TS 加餐可以试：

```bash
node interview/01-event-loop/typescript/01-types-vs-runtime.ts
```

本机 Node 26 可以直接执行；Node 22.6+ 支持原生类型擦除（早期版本可能需要 `--experimental-strip-types`），Node 20 不能直接运行 `.ts`。**Node 直接运行 `.ts` 只做类型擦除，不做类型检查**；完整类型检查需要 `tsc --noEmit`。本课的核心示例仍全部是 `.js`，不依赖 TS 工具链。

---

## 9. 常见误区清单

| 误区 | 更准确的理解 |
|---|---|
| “`setTimeout(fn, 0)` 会马上执行” | 只是尽快安排；要等当前同步代码和前面的任务，且延迟不精确 |
| “Promise 比 setTimeout 快” | 是微任务与未来任务的区别，不是速度比赛 |
| “微任务永远先执行” | 微任务只在当前任务/回调结束后的检查点执行；不能抢占正在运行的代码 |
| “async 函数整体在后台跑” | 到第一个 `await` 之前同步执行；await 之后是微任务恢复 |
| “nextTick 永远在所有 Promise 前” | Node 特有队列，有回调边界和场景前提；不要滥用 |
| “Node 是单线程” | JS 执行是单线程；运行时包含 libuv 线程池和操作系统线程 |
| “顶层 setImmediate 一定晚于/早于 setTimeout(0)” | 不保证；I/O 回调内的经典结论才可回答，工程上不要依赖 |
| “微任务不会影响渲染” | 微任务太多会让检查点清不完，导致渲染和 I/O 饥饿 |
| “TS 的 Promise 类型会改变调度” | 类型会被擦除，调度是运行时行为 |

---

## 10. 练习与自测

先做练习，再看答案：

```bash
node interview/01-event-loop/exercises/01-warm-up.js
node interview/01-event-loop/exercises/02-await.js
node interview/01-event-loop/exercises/03-node-io.js
```

**规则**：先写预测，再运行；只预测对的题不要跳过解释，要能说出每一步为什么。答案在 [solutions.md](./solutions.md)。

学完后，确认自己能独立做到：

- [ ] 用“调用栈 + 回调队列”解释为什么同步代码先跑完；
- [ ] 画出浏览器事件循环“一个任务 → 清空微任务 → 可能渲染”的模型；
- [ ] 解释 `await` 之后的代码去了哪里，并能预测执行顺序；
- [ ] 说出 Node 的 timers、poll、check 阶段，以及 `process.nextTick` 和 `setImmediate` 的定位；
- [ ] 回答顶层 `setTimeout(0)` 与 `setImmediate` 的顺序问题，并说出为什么不保证；
- [ ] 解释 microtask / CPU 阻塞如何让 I/O 或渲染“饿死”；
- [ ] 说明 TS 类型不会影响事件循环。

如果能在不看资料的情况下，用 2 分钟讲清“浏览器和 Node 的事件循环有什么不同”，这一课就过关了。

---

## 11. 延伸阅读

- [The Node.js Event Loop（Node 官方）](https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Understanding process.nextTick()（Node 官方）](https://nodejs.org/en/learn/asynchronous-work/understanding-processnexttick)
- [Event loop（MDN）](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop)
- [HTML Standard · Event loop processing model](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model)
- [Awaited&lt;T&gt;（TypeScript Handbook）](https://www.typescriptlang.org/docs/handbook/utility-types.html#awaitedtype)
