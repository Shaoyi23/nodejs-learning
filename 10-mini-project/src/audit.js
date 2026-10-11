// 审计层：EventEmitter 驱动的操作日志
// 知识点来源：模块 04（EventEmitter 实战用法）

const { EventEmitter } = require('node:events');

class AuditLogger extends EventEmitter {
  log(action, detail) {
    // 发布事件，不关心谁来消费 —— 解耦的精髓
    this.emit('log', {
      action,
      detail,
      at: new Date().toISOString(),
      pid: process.pid,
    });
  }
}

module.exports = new AuditLogger();
// 单例导出（CJS 模块缓存，模块 02 的知识点：require 两次拿到同一实例）

// 生产环境可以在这里监听 'log' 事件写入文件或发到日志服务：
// audit.on('log', (entry) => appendToLogfile(entry))
// 这里由 server.js 订阅打印到控制台 —— 观察解耦：数据层根本不知道日志的存在
