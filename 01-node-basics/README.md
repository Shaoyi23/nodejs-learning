# 01 · Node.js 基础：运行时与全局环境

## Node.js 到底是什么

一句话：**Node.js 是一个让 JS 脱离浏览器运行的运行时**，核心 = V8 引擎（执行 JS）+ libuv（事件循环 + 异步 I/O）+ 一堆 C++ 写的内置模块（fs、net、http…）。

它**不是**一门语言，也**不是**一个框架（Express 才是框架）。

和浏览器的区别：

| | 浏览器 | Node.js |
|---|---|---|
| 全局对象 | `window` | `global` / `globalThis` |
| DOM | 有 | 无 |
| 文件系统 | 无 | `fs` |
| 网络 | 只能发请求（fetch/XHR） | 可以**接收**请求、开 TCP 服务器 |
| 生命周期 | 随页面/标签页 | 进程常驻，你自己控制退出 |

## 前置知识自查

你应该已经会（React 开发者必备）：
- `async/await`、Promise、闭包、解构
- `npm install`、`package.json` 是什么

那么这个模块你需要补的是 Node 侧的"世界观"。

## 本模块示例

按顺序运行：

```bash
node examples/01-hello-node.js      # 最小程序 + globalThis 差异
node examples/02-process.js         # process 对象：argv、env、exit
node examples/03-stdin-stdout.js    # 标准流：和"终端"打交道（记得输入点东西 + Ctrl+D）
node examples/04-module-scope.js    # Node 的模块作用域和浏览器不同
node examples/05-npm-scripts.js     # 玩转 npm scripts
node examples/06-debug.js           # 用 node --inspect 配合 VS Code 调试
```

## 核心概念讲解

### 1. `process` 对象 —— 你和操作系统之间的桥

```js
process.argv     // 命令行参数数组，[0]=node路径 [1]=脚本路径 [2...]=用户输入
process.env      // 环境变量（前端熟悉的 process.env.VITE_xxx 就来自这里）
process.exit(1)  // 主动退出进程，非 0 表示出错
process.cwd()    // 当前工作目录（注意：不是脚本所在目录！）
process.platform // 'darwin' / 'win32' / 'linux'
```

CLI 工具（比如你用过的 create-vite）就是靠解析 `process.argv` 工作的。

### 2. 环境变量与配置

前端项目里 `.env` 是构建工具模拟的。在 Node 里它是真实存在的东西，读取方式：

```js
const port = process.env.PORT || 3000;
const dbUrl = process.env.DATABASE_URL;
```

实践约定：
- **配置通过环境变量注入**，不要把密码/密钥写进代码
- 开发时用 `node --env-file=.env app.js`（Node 20.6+ 原生支持，不需要 dotenv 包了）

### 3. `__dirname` 与 `import.meta.url`

浏览器里 `fetch('/api/xx')` 的路径基于页面 URL；Node 里读写文件需要**绝对路径**：

```js
// CommonJS
console.log(__dirname); // 当前文件所在目录（不是 cwd！）

// ESM 里没有 __dirname；文件系统路径用 fileURLToPath 处理 Windows 与转义字符：
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
const __dirname = dirname(fileURLToPath(import.meta.url));
```

### 4. 调试：别再只用 console.log

```bash
node --inspect-brk examples/06-debug.js
```

然后 VS Code → 运行和调试 → "附加到 Node 进程"，或者直接在 VS Code 里给 `.vscode/launch.json` 加配置打断点。和调试浏览器 JS 体验一致，这个必须学会。

## 练习

1. 写一个 `whoami.js`，输出：当前 Node 版本、操作系统、进程 pid、当前目录、脚本所在目录，共 5 行。
2. 写一个 CLI 脚本 `calc.js`，运行 `node calc.js add 3 5` 输出 `8`，支持 add/mul 两个子命令，参数不足时打印用法并 `process.exit(1)`。
3. 思考题：`process.cwd()` 和 `__dirname` 什么时候不相等？（在项目根目录运行 04 示例试试看。）
