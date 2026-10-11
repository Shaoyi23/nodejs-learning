// ESM 的 live binding：导出的是"活的绑定"

export let counter = 0;

export function incrementCounter() {
  counter++; // 直接改模块级变量，外部读到的就是新值
}

export function getCounter() {
  return counter;
}

// 对比 CJS counter.js：
//   CJS 导出对象属性快照，模块内部变量改了，外部看导出对象不一定变
//   ESM 导出绑定，变量一变，外面 import 到的名字就是新值
// 这也是为什么打包器只能对 ESM 做可靠的 tree-shaking —— 结构是静态可分析的
