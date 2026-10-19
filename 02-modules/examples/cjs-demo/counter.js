// 演示 CJS 的模块缓存，以及导出对象属性与模块局部变量的区别。
let count = 0;

function increment() {
  count++;
}

// 创建时 count 的数值（0）被写入对象属性；之后 increment 不会更新该属性。
// 需要暴露实时状态时，可导出 getter：get count() { return count }。
module.exports = { count, increment };
