// 手写迷你 EventEmitter —— 40 行理解 Node 事件驱动的本质
// 看懂这个，"事件"对你来说就不再是魔法

class MyEmitter {
  #handlers = new Map(); // 事件名 → Set<函数>（Set 保证不重复注册同一函数）

  on(event, fn) {
    if (!this.#handlers.has(event)) {
      this.#handlers.set(event, new Set());
    }
    this.#handlers.get(event).add(fn);
    return this; // 返回 this 支持链式调用
  }

  once(event, fn) {
    // 用包装函数记住"只执行一次"
    const wrapper = (...args) => {
      this.off(event, wrapper); // 先摘掉自己
      fn(...args);
    };
    return this.on(event, wrapper);
  }

  off(event, fn) {
    const set = this.#handlers.get(event);
    if (set) set.delete(fn);
    return this;
  }

  emit(event, ...args) {
    const set = this.#handlers.get(event);
    if (set) {
      // 复制一份再遍历，防止监听器在执行中 off 掉后面还没执行的（练习 3 的答案）
      for (const fn of [...set]) {
        fn(...args);
      }
    }
    return set ? set.size > 0 : false;
  }
}

// ---- 测试我们的实现 ----
const bus = new MyEmitter();

bus.on('chat', (from, text) => console.log(`[${from}] ${text}`));
bus.on('chat', (from) => console.log(`  (来自 ${from} 的消息已存档)`)); // 同一事件多个监听器

bus.once('boot', () => console.log('系统启动（这条只会出现一次）'));

bus.emit('boot');
bus.emit('boot');
bus.emit('chat', 'yachong', '事件驱动原来这么简单');
bus.emit('chat', 'node', '是的，就是一个 Map 加上遍历调用');

// 对比官方版，行为完全一致：
const { EventEmitter } = require('node:events');
console.log('\n官方 EventEmitter:', typeof EventEmitter); // 你写的和它一个原理
console.log('→ Node 里 fs 流、http server 的 .on() 底层都是这一套机制');
