// 实战：任务进度上报器 —— EventEmitter 的典型业务用法
// 场景：后台批量任务（如批量压缩图片），需要向多个关注方报告进度

const { EventEmitter } = require('node:events');

class TaskRunner extends EventEmitter {
  constructor(tasks) {
    super(); // 继承 EventEmitter（Node 核心类的标准姿势）
    this.tasks = tasks;
  }

  async run() {
    this.emit('start', { total: this.tasks.length, at: new Date() });

    for (let i = 0; i < this.tasks.length; i++) {
      const { name, duration } = this.tasks[i];

      this.emit('progress', { current: i + 1, total: this.tasks.length, name });

      // 模拟执行任务
      await new Promise((r) => setTimeout(r, duration));

      // 万一失败，发 error 事件（EventEmitter 约定俗成的契约）
      if (name === '坏任务') {
        this.emit('error', new Error(`任务 ${name} 执行失败`));
        continue; // 生产中可以决定要不要中断
      }

      this.emit('task-done', { name });
    }

    this.emit('done', { finishedAt: new Date() });
  }
}

// ---- 使用方：日志、进度条、统计 —— 各自独立订阅，互不干扰 ----
const runner = new TaskRunner([
  { name: '下载图片', duration: 100 },
  { name: '压缩图片', duration: 150 },
  { name: '坏任务', duration: 50 },
  { name: '上传 CDN', duration: 120 },
]);

// 关注方 1：进度条（就像前端组件订阅状态）
runner.on('progress', ({ current, total, name }) => {
  const bar = '█'.repeat(current) + '░'.repeat(total - current);
  process.stdout.write(`\r${bar} ${current}/${total} - ${name}`);
});

// 关注方 2：单任务日志
runner.on('task-done', ({ name }) => console.log(`  ✓ ${name} 完成`));

// 关注方 3：必须处理 error（否则 emit('error') 会崩进程）
runner.on('error', (err) => console.log(`  ✗ ${err.message}，继续处理其余任务`));

// 收尾
runner.once('done', () => {
  console.log('\n全部任务处理完毕');
  // 真实项目里这里可以清理资源、发送通知等
});

runner.run();
