# 05 · Buffer 与 Stream：Node 处理数据的两把利器

前端处理的数据通常是字符串/JSON/小文件；Node 服务端要处理的是**几 GB 的文件、持续的网络字节流**。Buffer 和 Stream 就是为此而生——这也是 Node 面试区分度最高的主题。

## Buffer：二进制数据的容器

`fs.readFileSync` 返回的、socket 收发的、加密 API 输入输出的——全是 Buffer。

```js
const buf = Buffer.from('hello');        // buf.length === 5，一个字母一个字节
Buffer.from('你好');                      // length === 6，中文 UTF-8 占 3 字节！
buf.toString('utf8');                     // 转回字符串
buf.toString('hex');                      // '68656c6c6f'
Buffer.concat([a, b]);                    // 拼接
```

核心认知：**Buffer 是定长的**（更像 `Uint8Array`，不是动态数组）；**字符串长度 ≠ 字节数**（写中文相关的截断/统计逻辑时必踩的坑）。

## Stream：分块处理流式数据

一次性 `readFile` 读 2GB 文件通常会把整个结果放进内存。Stream 可以分块处理并通过背压限制缓冲区增长；内存占用通常受高水位等因素约束，但不保证绝对恒定，也不意味着可以无条件处理无限数据。

```
Source（来源）→ [chunk, chunk, chunk ...] → Sink（去处）
磁盘文件          64KB 一块一块流            HTTP 响应
```

四种 Stream 类型：

| 类型 | 用途 | 例子 |
|---|---|---|
| Readable | 读 | `fs.createReadStream`、HTTP 请求体 |
| Writable | 写 | `fs.createWriteStream`、HTTP 响应 |
| Duplex | 双向 | TCP socket |
| Transform | 进/出都变换 | zlib 压缩、crypto |

## 本模块示例

```bash
cd 05-buffer-stream/examples
node 01-buffer-basics.js       # Buffer 编码、中文坑、结构
node 02-stream-basics.js       # 可读/可写流基础，背压问题演示
node 03-pipe.js                # pipe + 链式 Transform（压缩再加密）
node 04-readline.js            # 逐行读取大文件（日志分析场景）
```

**重点玩 02 的背压部分**：它是"为什么 pipe 比手动 on('data') 好"的答案。

## 关键概念：背压（Backpressure）⭐面试必考

Writable 处理速度 < Readable 生产速度时（比如千兆网卡读盘、56K 慢客户端下载），数据会在内存里堆积。`write()` 返回 `false` 表示"我吃不下了"，规范的做法是等 `drain` 事件再继续写。**`pipe()` 内部帮你处理了这一切**，所以能用 pipe 就用 pipe。

## 和前端的连接点

- Node 的 `fetch` 响应 `res.body` 使用 Web Streams API；许多 Node API（如 `http.IncomingMessage`）使用 Node.js Stream，二者有关联但接口并不相同，可用 `Readable.fromWeb()` 等转换。
- 前端上传大文件的 `FormData`，服务端接的就是流
- 你部署时的 gzip：`zlib.createGzip()` 就是一个 Transform 流

## 练习

1. 写代码验证：`Buffer.from('A').length` 和 `Buffer.from('中').length` 各是多少，`'中'.length` 又是多少？解释三者。
2. 用 `createReadStream` + `readline` 统计本模块 README.md 有多少行、多少个 "Stream"（大小写不敏感）。
3. 实现"复制文件并在终端打印进度"：用流复制一个大文件，`data` 事件里根据累计字节/总大小打印百分比。
