// EventEmitter 核心 API 全览

const { EventEmitter } = require('node:events');
const emitter = new EventEmitter();

// 1. 基本订阅/发布
emitter.on('greet', (name, greeting) => {
  console.log(`1. on 注册的监听器收到: ${greeting}, ${name}`);
});
emitter.emit('greet', 'yachong', '你好');
// 注意：emit 是【同步】调用！下面这行要等监听器执行完才打印
console.log('   ← emit 返回后这行才执行，说明 emit 不进事件队列\n');

// 2. once：只触发一次
emitter.once('init', () => console.log('2. once 监听器只执行这一次'));
emitter.emit('init');
emitter.emit('init'); // 静默忽略

// 3. off：必须传同一个函数引用
const handler = (msg) => console.log(`3. handler 收到: ${msg}`);
emitter.on('msg', handler);
emitter.emit('msg', '第一次（能收到）');
emitter.off('msg', handler);
emitter.emit('msg', '第二次（收不到）'); // 静默

// 4. error 事件：没有监听器会【崩溃进程】！
emitter.on('error', (err) => console.log('4. error 被监听器接住:', err.message));
emitter.emit('error', new Error('数据库连接失败'));
// 注释掉上面的 on('error') 再运行试试 —— 进程直接崩溃
// 这就是 Node 服务端必须处理 error 事件的原因

// 5. 其他常用 API
console.log('\n5. listenerCount("greet"):', emitter.listenerCount('greet'));
emitter.eventNames(); // 所有已注册的事件名
emitter.setMaxListeners(20); // 调大警告阈值（默认 10）

// 6. process 本身就是一个 EventEmitter！
console.log('   process 是 EventEmitter 的实例:', process instanceof EventEmitter);
process.on('custom-event', (v) => console.log(`   process 也能发事件: ${v}`));
process.emit('custom-event', '任何对象都可以');
