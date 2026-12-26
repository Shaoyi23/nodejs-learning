# Node.js 系统学习项目

> 面向有 React/前端经验、但未系统学习过 Node.js 的开发者。
> 你已经懂 JS 语法、异步 Promise/async-await、npm 的基本用法，所以本项目**跳过 JS 语法**，直接聚焦 Node 特有的部分。
>
> 另有一条独立的 [JS/TS 面试专项](./interview/README.md)：从事件循环开始，专门准备面试里的原理题。Node 主线负责“怎么用”，面试专项负责“为什么”和“怎么答”。

## 这个项目怎么用

每个模块 = 一个文件夹，结构统一：

```
NN-module-name/
├── README.md      # 该模块的讲义：概念 + 为什么 + 怎么用
└── examples/      # 可运行的示例代码，注释即讲解，边跑边看输出
```

**学习方式**：先读 README → 逐个跑 example（`node examples/xxx.js`）→ 做每个 README 末尾的练习。Node 主线的练习不写答案，卡住了让 AI 给提示而不是直接要代码；[面试专项](./interview/README.md) 的课程会单独放答案与逐步推导，也请先预测再看。

## 学习路线（建议 2~3 周，每天 1~2 小时）

| 阶段 | 模块 | 内容 | 预计时间 |
|------|------|------|----------|
| 入门 | [01-node-basics](./01-node-basics) | Node 是什么、全局对象、process、环境变量、REPL、调试 | 0.5 天 |
| 入门 | [02-modules](./02-modules) | CommonJS vs ESM、npm 依赖机制、package.json 深入 | 1 天 |
| 核心 | [03-event-loop-async](./03-event-loop-async) | 事件循环机制、微/宏任务、为什么浏览器知识在这里要修正 | 1 天 |
| 核心 | [04-event-emitter](./04-event-emitter) | 事件驱动模型，自己实现一个 EventEmitter | 0.5 天 |
| 核心 | [05-buffer-stream](./05-buffer-stream) | Buffer 与 Stream，Node 最高频的面试题之一 | 1 天 |
| 核心 | [06-file-system](./06-file-system) | fs 同步/异步/流式读写、path 模块 | 0.5 天 |
| 进阶 | [07-http-server](./07-http-server) | 原生 http 模块：手写一个路由 + 静态文件服务 | 1 天 |
| 进阶 | [08-express-web](./08-express-web) | Express：中间件模型、REST API、连接你已经会的世界 | 1 天 |
| 进阶 | [09-child-process](./09-child-process) | 子进程、worker_threads、cluster、进程模型 | 1 天 |
| 实战 | [10-mini-project](./10-mini-project) | 综合实战：文件持久化的 Todo REST API | 2 天 |
| 收尾 | [11-production-basics](./11-production-basics) | 输入校验、安全边界、优雅关闭、日志与诊断 | 1 天 |

## JS/TS 面试专项（独立支线）

> 和 Node 主线互补的面试考点线，按主题学习，不占主线路由顺序。详情见 [面试专项总览](./interview/README.md)。

- [01 · 事件循环 Event Loop](./interview/01-event-loop/README.md)：从调用栈、微任务讲到 Node 阶段、nextTick / setImmediate，含浏览器对比、TS 类型视角、排序练习和面试答题模板。

先跑第一个示例试试：

```bash
node interview/01-event-loop/examples/01-basic-order.js
```

## 快速开始

```bash
cd nodejs-learning

# 确认 Node 版本（本项目按 Node 20+ 编写，LTS 即可）
node -v

# 跑第一个示例
node 01-node-basics/examples/01-hello-node.js

# 08 模块需要安装依赖（在 PowerShell 中）
Set-Location 08-express-web; npm install

# 回到项目根目录后，验证综合实战项目
Set-Location ..
npm test
```

## 常用命令

```bash
npm start        # 运行 01 模块的第一个示例
npm run dev:todo # 启动 10 模块 Todo REST API
npm test         # 运行 10 模块集成测试
```

## 前端 → Node 的认知切换清单

从浏览器转过来，这几件事最容易踩坑，学习过程中反复对照：

1. **没有 DOM/window**。全局对象是 `global`（CJS）或 `globalThis`（通用），有 `process`、`Buffer`。
2. **模块不是 ES Module 原生优先**（虽然新项目越来越是了）。`.cjs` / `.mjs` / `"type": "module"` 三种方式决定走哪套系统，见模块 02。
3. **你的代码通常是常驻进程**，不是"打开页面 → 执行 → 关掉"。内存泄漏、未关闭的连接真的会积累。
4. **JS 执行与 I/O 是两回事**。JS 回调通常在一个线程执行；异步 I/O 由操作系统或 libuv 处理，部分任务使用线程池，见模块 03 和 09。
5. **`__dirname`/`import.meta.url`** 取代了浏览器的相对路径 URL；`fs` 取代了 localStorage/后端 API。
6. **调试器比 console.log 好用**：VS Code 里 F5 或点 "Run and Debug"，可以直接打断点，见模块 01。

## 推荐资料

- 官方文档（当字典查，比教程靠谱）：https://nodejs.org/docs/latest-v22.x/api/
- 《Node.js 设计模式》：进阶后再读，前几章的模块和事件循环讲得很好
- The Node.js Best Practices 仓库：https://github.com/goldbergyoni/nodebestpractices

## 进度打卡

- [ ] 01-node-basics
- [ ] 02-modules
- [ ] 03-event-loop-async
- [ ] 04-event-emitter
- [ ] 05-buffer-stream
- [ ] 06-file-system
- [ ] 07-http-server
- [ ] 08-express-web
- [ ] 09-child-process
- [ ] 10-mini-project
- [ ] 11-production-basics

**JS/TS 面试专项**

- [ ] 01-event-loop（事件循环）
