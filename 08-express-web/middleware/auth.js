// API Key 认证中间件 —— 演示"中间件拦截请求"和"往 req 上挂数据"

module.exports = function auth(req, res, next) {
  const apiKey = req.headers['x-api-key']; // 注意 header 一律小写（模块 07 讲过）

  if (apiKey !== 'secret123') {
    // 不调 next()，直接响应 —— 这就是"拦截"
    res.status(401).json({ error: '无效的 API Key，请携带 X-API-Key: secret123' });
    return;
  }

  // 认证通过：把用户信息挂到 req 上，下游路由都能拿到
  // （req 本质是个增强过的对象，中间件之间靠它传递上下文 —— 洋葱模型的"血管"）
  req.user = { name: 'yachong', role: 'admin' };

  next();
};

// 真实项目里这里是查数据库/JWT 验证，但中间件结构一模一样：
//   1. 从请求里拿凭证
//   2. 验证（失败就 res 响应并 return）
//   3. 挂 req.xxx 供下游使用
//   4. next()
