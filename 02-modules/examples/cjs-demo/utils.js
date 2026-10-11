// 一个普通的 CJS 工具模块

function greet(name) {
  return `你好, ${name}! 这条消息来自 CJS 模块`;
}

function formatDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// 标准导出方式：给 module.exports 赋一个新对象
module.exports = { greet, formatDate };

// 注意：exports 是 module.exports 的快捷引用，
// exports.greet = greet  等价于往最终对象上挂属性，OK
// exports = {...}        则切断了引用，外面拿到空对象，BUG！（练习 2 就是让你踩这个）
