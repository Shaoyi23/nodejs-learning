// 模块作用域：Node 和浏览器的一大区别

// 浏览器（ESM script 标签）里：顶层 var 会挂到 window 上
// Node 里：每个文件就是一个模块作用域，顶层变量不会污染全局

// CommonJS 写法下，每个模块被包在一个函数里，大致等价于：
// (function (exports, require, module, __filename, __dirname) {
//   ...你的代码...
// });
// 这就是为什么 CJS 里 require/module/exports 是"凭空出现"的！

// 顶层变量，只在当前文件可见，不是全局变量
const hidden = '模块私有，外面看不到';

// 对比：真正挂到全局的是 globalThis.xxx
globalThis.leaked = '这个真的是全局的';

// 1. 当前模块的文件路径信息
console.log('__filename:', __filename); // 当前文件的绝对路径
console.log('__dirname: ', __dirname); // 当前文件所在目录

// 2. 注意区分 cwd（工作目录）和 __dirname（脚本目录）
// 在项目根目录运行本文件试试：
//   cd nodejs-learning && node 01-node-basics/examples/04-module-scope.js
// 你会发现两者不同 —— cwd 是"你在哪里执行命令"，__dirname 是"文件住在哪里"
console.log('process.cwd():', process.cwd());
console.log('→ cwd 和 __dirname 一样吗?', process.cwd() === __dirname);

// 3. module.exports —— 当前模块对外暴露的东西（模块 02 细讲）
console.log('\nmodule.exports 当前值:', module.exports);
console.log('exports === module.exports:', exports === module.exports);
