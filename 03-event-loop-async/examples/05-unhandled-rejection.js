// 未捕获的异步错误：Node 的默认行为比你以为的凶

// 1. 同步抛错 → 可以 try/catch
try {
  JSON.parse('这不是json');
} catch (e) {
  console.log('1. 同步错误被捕获:', e.message.slice(0, 30));
}

// 2. 异步回调里抛错 → try/catch 罩不住！
try {
  setTimeout(() => {
    throw new Error('异步抛出的错误，外面的 try 抓不到');
  }, 10);
} catch (e) {
  console.log('永远执行不到这里');
}

// 3. 未捕获异常的兜底：uncaughtException
process.on('uncaughtException', (err) => {
  console.log('\n3. uncaughtException 兜底:', err.message);
  console.log('   注意：正式项目里不建议在这里继续干活，');
  console.log('   最佳实践是记日志然后重启进程（让 pm2/k8s 拉起来）');
});

// 4. 未处理的 Promise 拒绝（Node 15+ 默认直接崩！）
process.on('unhandledRejection', (reason) => {
  console.log('\n4. unhandledRejection 兜底:', reason.message);
});

// 5. await 的错误处理姿势（你写 React 时可能习惯了 .catch，服务端更推荐 try/catch）
async function risky() {
  throw new Error('服务端常见错误：数据库连不上');
}

async function main() {
  try {
    await risky();
  } catch (e) {
    console.log('\n5. await + try/catch:', e.message);
  }
}
main();

setTimeout(() => {
  console.log('\n→ 体会：异步错误穿透了 try/catch，');
  console.log('  最后靠进程级事件兜住。');
  console.log('  写服务端代码时，每个 async 边界都要有错误处理路径！');
}, 20);

// 未处理的 rejection 在 Node 15+ 会打印警告并直接退出进程（--unhandled-rejections=throw 是默认值），
// 这里因为我们注册了 unhandledRejection 监听器，所以不会崩。
