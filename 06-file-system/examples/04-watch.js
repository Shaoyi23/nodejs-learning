// fs.watch：文件变更监听 —— 所有热更新工具（vite/webpack/nodemon）的原理雏形

const fs = require('node:fs');
const path = require('node:path');

const watchDir = path.join(__dirname, 'watched');
fs.mkdirSync(watchDir, { recursive: true });

// 写一个会被监听的文件，让你观察输出
const target = path.join(watchDir, 'live.txt');
fs.writeFileSync(target, 'v1');

console.log(`正在监听目录: ${watchDir}`);
console.log('另开一个终端执行：');
console.log(`  echo v2 > "${target}"`);
console.log(`  touch "${target}"`);
console.log('观察下面的事件输出，Ctrl+C 退出\n');

// 监听目录（监听单个文件用 fs.watchFile，那是轮询实现的，性能差）
try {
  const watcher = fs.watch(watchDir, (eventType, filename) => {
    console.log(`[事件] type=${eventType} file=${filename} at ${new Date().toLocaleTimeString()}`);
    // eventType: 'change' 内容变化 / 'rename' 创建、删除、改名
  });
  watcher.on('error', (err) => console.error('监听出错:', err));
} catch (err) {
  console.error('启动监听失败:', err);
}

// 定时自己也改一次，保证不改文件也能看到事件
setTimeout(() => {
  fs.appendFileSync(target, '\n脚本自动追加的内容');
}, 2000);
setTimeout(() => {
  fs.appendFileSync(target, '\n再来一次');
}, 5000);

// 知识点：
// 1. watch 底层是操作系统机制（macOS: FSEvents / Linux: inotify / Win: ReadDirectoryChangesW）
// 2. 事件可能重复触发/合并 —— 所以 vite 等工具还要自己做防抖
// 3. 编辑器保存常是"写临时文件再改名"，会看到 rename 事件而不是 change
// 4. 这也是 nodemon（保存自动重启）的实现原理
