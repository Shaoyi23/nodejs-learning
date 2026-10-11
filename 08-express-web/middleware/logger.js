// 手写请求日志中间件 —— 对比着看 npm 上的 morgan 包（原理完全一致）

module.exports = function logger(req, res, next) {
  const start = Date.now();

  // res 的 'finish' 事件：响应发送完毕（EventEmitter 模块的知识点落地）
  res.on('finish', () => {
    const cost = Date.now() - start;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${cost}ms)`
    );
  });

  next(); // ⚠️ 不调用 next，请求会永远挂起（最常见的中间件 bug）
};
