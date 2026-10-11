// CommonJS 演示：老项目 & 大量 npm 包的写法
// 运行：node main.js

// 1. 导入内置模块（推荐加 node: 前缀，一眼区分内置/第三方）
const path = require('node:path');
// 2. 导入自己写的文件（必须 ./ 开头，否则会去 node_modules 找！）
const { greet, formatDate } = require('./utils');
// 3. 导入 JSON（CJS 独有能力，ESM 需要 with { type: 'json' } 断言）
const config = require('./config.json');

console.log(greet('yachong'));
console.log('当前时间:', formatDate(new Date()));
console.log('config 来自 JSON:', config);

// 4. 演示"值的拷贝"：CJS 导出后，模块内部修改不影响外面
const counter = require('./counter');

console.log('初始 count:', counter.count); // 0
counter.increment();
counter.increment();
console.log('外部调用两次后 count:', counter.count); // 2（改的是模块内部状态）

// 但如果你直接重新赋值导出对象，外面的引用不会变——体会差异：
console.log('\n→ CJS 导出的是对象的引用，只要不重新赋值 module.exports，内外共享同一个对象');

// 5. 模块缓存：require 同一模块两次，拿到的是同一个实例
const counterAgain = require('./counter');
console.log('counter === counterAgain:', counter === counterAgain); // true
console.log('再次拿到的 count（缓存命中）:', counterAgain.count);    // 2，不是 0

// 这意味着 CJS 模块是天然的单例 —— 常用来做全局配置、连接池
console.log('\n本文件绝对路径:', __filename);
console.log('所在目录:', __dirname);
console.log('拼接路径:', path.join(__dirname, 'config.json'));
