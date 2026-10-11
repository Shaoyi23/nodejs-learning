# 09 · 子进程与多线程：突破"单线程"

模块 03 说过：JS 执行单线程，CPU 密集任务会阻塞事件循环。这一章就是解药——以及理解 Node 服务在多核 CPU 上怎么吃满资源的。

## 四种"并行"手段对比

| 手段 | 开的是什么 | 适用场景 | 通信方式 |
|---|---|---|---|
| `child_process.spawn` | 独立子进程 | 调用系统命令（git/ffmpeg）、跑脚本 | stdin/stdout 流 |
| `child_process.exec` | 独立子进程（shell） | 同上，但输出进内存，有 1MB 上限 | 一次性回调 |
| `worker_threads` | 线程（同进程） | CPU 密集计算：图片处理/压缩/加密 | `postMessage`（类似 Web Worker！） |
| `cluster` | 多个进程 | **多核 HTTP 服务器**（每个核一个进程） | IPC |

**前端知识复用**：`worker_threads` 的 API 和浏览器的 Web Worker 几乎一样——`new Worker`、`postMessage`、`on('message')`。你已经会了 80%。

## 本模块示例

```bash
cd 09-child-process/examples
node 01-spawn.js           # spawn：流式调用系统命令
node 02-exec.js            # exec/execFile 与 shell 注入风险
node 03-worker-threads.js  # worker_threads：CPU 密集任务不阻塞主线程
node 04-cluster.js         # cluster：多核 HTTP 服务器（压测你的 Mac）
```

## 怎么选（决策树）

```
要跑外部程序（命令行工具）？
  ├─ 是 → 输出可能很大？spawn : exec
  └─ 否 → CPU 密集的纯计算？
          ├─ 是 → worker_threads（比进程轻，共享内存可选）
          └─ 否（是 HTTP 服务想利用多核）→ cluster（PM2/Docker 大多帮你做了）
```

## 必须知道的实践点

1. **`exec` 有命令注入风险**：`exec(\`convert ${userInput}\`)` 遇到 `` ;rm -rf ~ `` 就完了。用户输入进命令必须用 `execFile` 的参数数组，永远不要字符串拼接。
2. **cluster 是多进程**：每个 worker 有独立内存（模块级变量不共享！），跨 worker 状态要靠 IPC 或 Redis——这解释了很多"本地好好的，部署后状态对不上"的灵异事件。
3. **worker_threads 和事件循环并行**：主线程继续处理请求，worker 里跑计算。它不是浏览器专属，是 `worker_threads` 模块（`new Worker` 需要 `node:` 前缀的文件路径）。

## 练习

1. 用 `spawn` 写一个 `dir-size.js`：调用 `du -sh <目录>` 统计任意目录大小，输出流式透传给用户。
2. 把 `03-worker-threads.js` 的任务改成 `JSON.parse` 一个 100MB 的 JSON 字符串，对比主线程 vs worker 的服务器响应差异（配合模块 03 的 04-blocking-demo.js）。
3. 思考题：cluster 模式下 4 个 worker 同时 `fs.appendFile` 同一个日志文件会怎样？（提示：文件写入不是原子的）
