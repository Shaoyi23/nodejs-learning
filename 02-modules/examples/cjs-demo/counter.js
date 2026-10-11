// 演示模块状态 + 缓存（单例模式的最简实现）

let count = 0;

function increment() {
  count++;
}

module.exports = { count, increment };

// ⚠️ 注意坑：上面导出的 count 是"值拷贝"！
// increment() 改的是模块内部变量 count，但外界一开始解构拿到的 count 还是旧值。
// 运行 main.js 时你看到 count 变了，是因为我们在 increment() 之后
// 又访问了一次 counter.count —— 等等，为什么变了？
//
// 解答：module.exports = { count, increment } 导出的是"对象"，
// 外部访问 counter.count 时读的是对象属性，而这个属性是初始化时的快照……
//
// 真正的行为：require 拿到这个对象后，count 属性就是 0（快照）。
// increment() 只改模块内部的 let count，不碰导出对象。
// 但 main.js 里能打印出 2 —— 试着解释一下为什么？（提示：对比"对象属性"和"原始类型解构"）
//
// 把 main.js 里的访问方式换成:
//   const { count } = require('./counter')
//   increment()
//   console.log(count)   // 依然打印 0！因为解构发生在 increment 之前，拿到了快照
//
// 结论：CJS 想暴露可变状态，要么导出 getter 函数，要么挂在对象上改属性。
// ESM 的 live binding 天然没这个问题 —— 去 esm-demo 对比！
