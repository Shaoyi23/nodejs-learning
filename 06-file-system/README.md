# 06 · 文件系统：fs 与 path

前端和文件系统唯一的关系可能就是 `File` 对象了；在 Node 里，fs 是配置、日志、数据持久化、CLI 工具的基础。

## 现代写法一页纸

```js
const fs = require('node:fs/promises');  // ⭐ 默认用它：Promise 风格
const fsSync = require('node:fs');        // 同步版：只在启动时加载配置用
const { join } = require('node:path');

// Promise 风格（配合 async/await，你最喜欢的写法）
await fs.writeFile('./data.txt', '内容');
const text = await fs.readFile('./data.txt', 'utf8');

// 目录操作
await fs.mkdir('./logs', { recursive: true });
const files = await fs.readdir('.');
const stat = await fs.stat('./data.txt');  // 大小、mtime、isDirectory()...
await fs.rm('./old-dir', { recursive: true, force: true });
```

**路径原则**：先想清相对谁。相对 `process.cwd()` 的路径适合用户传入的命令行路径；相对模块文件的资源路径可从 `import.meta.url`（ESM）或 `__dirname`（CJS）构造。`path.join`/`path.resolve` 负责平台分隔符，但不会自动验证路径安全，也不改变相对路径的基准。

## 本模块示例

```bash
cd 06-file-system/examples
node 01-fs-basics.js       # 读写删查全流程（Promise 风格）
node 02-path-module.js     # path 拼接、__dirname、相对 cwd 的坑
node 03-json-store.js      # 实战：无数据库的 JSON 文件持久化（模块 10 会用到）
node 04-watch.js            # fs.watch：文件变更监听（vite 热更新的原理雏形）
```

## 三种 API 风格怎么选

| 风格 | 例子 | 什么时候用 |
|---|---|---|
| 回调 | `fs.readFile(f, cb)` | 传统代码，新代码别写 |
| 同步 | `fs.readFileSync(f)` | 只在进程启动加载配置/CLI 脚本，**服务端运行期间禁用**（阻塞事件循环） |
| Promise | `fs.promises.readFile` | ⭐ 默认选择 |

## 练习

1. 写一个 `copy-tree.js`：递归复制一个目录到另一个位置（提示：`readdir` + `stat` 判断文件/目录 + 递归）。
2. 给 `03-json-store.js` 增加 `delete(id)` 和 `update(id, patch)` 方法。
3. 思考题：为什么 `fs.existsSync` 存在但被认为"能不用就不用"？如果检查"文件存在再读取"，正确的姿势是什么？（提示：TOCTOU 竞争条件 + EBUSY，直接 try/catch `readFile`）
