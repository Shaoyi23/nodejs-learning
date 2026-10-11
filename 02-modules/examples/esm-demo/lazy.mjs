// 动态导入的示例模块（被 main.mjs 按需加载）

export function lazy() {
  return '我是 lazy.mjs，只有真正 import() 我时才会被加载和执行';
}
