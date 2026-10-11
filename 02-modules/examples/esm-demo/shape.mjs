// named exports + default export 并存的模块

export function add(a, b) {
  return a + b;
}

export const multiply = (a, b) => a * b;

export default function () {
  return '我是 shape.mjs 的默认导出，一个匿名函数，导入时可以随便起名字';
}

export const PI_ROUGH = 3.14;
