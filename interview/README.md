# JS/TS 面试专项

> 这是与 Node 主线并行的**面试考点线**：不加新框架，也不代替主线，而是把 JS/TS 面试里反复出现的原理题从零讲清楚。
>
> Node 主线偏“怎么用、怎么跑起来”；这里偏“为什么这样执行、面试官追问时怎么答”。

## 为什么单独开这一条线

Node 主线的 [03 事件循环模块](../03-event-loop-async/README.md) 已经讲过一次异步，但那一版偏向 Node 使用场景。面试专项会换一种讲法：

1. 先建立直觉，再上规范和阶段图；
2. 把 JS 运行时的“为什么”讲透，而不是只背输出顺序；
3. 专门对比浏览器和 Node，补上容易混的下标；
4. 加入 TS 的追问角度；
5. 每课都有可运行示例、预测练习、答案推导和面试答题模板。

## 当前课程

| 课程 | 主题 | 状态 | 入口 |
|---|---|---|---|
| 01 | 事件循环 Event Loop：浏览器 → Node → nextTick / setImmediate → TS 类型视角 | ✅ 已完成 | [进入课程](./01-event-loop/README.md) |

事件循环这一课的配套文件：

- 详细讲义：[01-event-loop/README.md](./01-event-loop/README.md)
- 可运行示例：[01-event-loop/examples](./01-event-loop/examples)
- 输出题练习：[01-event-loop/exercises](./01-event-loop/exercises)
- 练习答案：[01-event-loop/solutions.md](./01-event-loop/solutions.md)
- 面试速查卡：[01-event-loop/cheatsheet.md](./01-event-loop/cheatsheet.md)

## 怎么学

- 先读讲义，每看到“先猜一下”就真的停下来写答案；
- 再运行对应示例，对比自己的预测；
- 然后做 `exercises`，最后才看 `solutions.md`；
- 面试前只看 `cheatsheet.md`，并尝试用 90 秒口述一遍；
- 一个主题能讲清“结论 + 原因 + 边界”，比刷十道同质题更有用。

## 与 Node 主线的关系

| 需求 | 去哪里 |
|---|---|
| 学会在 Node 里写异步代码、并发控制、报错处理 | [03-event-loop-async](../03-event-loop-async/README.md) |
| 准备面试，能解释浏览器/Node 事件循环差异、手推代码顺序 | 本线 01 课程 |
| 系统补齐 JS 基础面试题 | 本线后续 JS 专题 |
| 系统补齐 TS 类型面试题 | 本线后续 TS 专题 |

## 后续专题（计划中，未生成链接）

> 这里只列方向，避免放出点进去是空文件的“假链接”。实际顺序会根据学习反馈调整。

**JavaScript**

- 作用域、闭包与执行上下文
- `this`、原型链与继承
- Promise 手写与异步进阶
- 模块系统与打包相关
- 内存管理与垃圾回收基础
- 浏览器渲染与性能基础

**TypeScript**

- 类型擦除、编译期与运行时的边界
- 泛型、类型推断与条件类型
- 联合类型收窄、工具类型
- `async` / Promise 的类型推导
- Node 与 DOM 类型冲突（如 `setTimeout` 返回类型）

## 面试前的使用方式

如果离面试只剩半小时：打开对应课程的 `cheatsheet.md`，看“答题模板”和“高频问答”，然后合上资料，把 30 秒版本对着空白页复述一遍。卡住的地方回到讲义对应章节重读。
