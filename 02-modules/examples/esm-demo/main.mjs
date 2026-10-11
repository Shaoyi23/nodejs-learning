// ESM 演示：现代 Node 项目 & 你在 React 里天天写的写法
// 运行：node main.mjs（或 node main.js，本目录 package.json 已声明 type:module）

import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// 1. 导入自己写的模块 —— named import 和 default import
import { add, multiply } from './math.mjs';
import defaultFn, { PI_ROUGH } from './shape.mjs';

console.log('add(2, 3) =', add(2, 3));
console.log('multiply(4, 5) =', multiply(4, 5));
console.log('default export:', defaultFn());
console.log('named export 常量:', PI_ROUGH);

// 2. ESM 的 live binding：导出的是"绑定"而不是快照
import { getCounter, incrementCounter } from './live.mjs';

console.log('\nlive binding 演示:');
console.log('初始:', getCounter()); // 0
incrementCounter();
incrementCounter();
console.log('两次 increment 后:', getCounter()); // 2 —— 内部状态实时反映

// 3. __dirname 的 ESM 替代方案（高频问题，必须会背）
const __filenameEsm = fileURLToPath(import.meta.url);
const __dirnameEsm = dirname(__filenameEsm);
console.log('\nESM 版 __filename:', __filenameEsm);
console.log('ESM 版 __dirname: ', __dirnameEsm);
console.log('拼路径:', join(__dirnameEsm, 'math.mjs'));

// 4. 顶层 await —— ESM 独有，函数外面直接 await
//    CJS 里只能包在 async 函数或 .then() 里
const sleepy = async (ms) => new Promise((r) => setTimeout(r, ms));
await sleepy(100); // 没有 await 会怎样？会变成微任务悬空，顺序错乱
console.log('\n顶层 await 也能用 —— 注意顶层 await 会让后续 import 它的模块等待它完成');

// 5. import() 动态导入：按需加载（CJS 里也有，但 ESM 是原生的）
const { lazy } = await import('./lazy.mjs');
console.log(lazy());
