// npm scripts：你天天用，但值得系统过一遍

// 这个示例需要通过 npm script 运行才有意义，先看 01-node-basics 的 package.json：
// {
//   "scripts": {
//     "demo": "node examples/05-npm-scripts.js"
//   }
// }

// 关键知识点（以根目录 package.json 的 scripts 为例）：

// 1. npm run 执行的命令，会把 node_modules/.bin 加到 PATH 里
//    所以 scripts 里可以直接写 "eslint ." 而不用写 "node_modules/.bin/eslint"

// 2. 命令可以串联：
//    "build": "npm run lint && npm run build:client"   ← && 前一个成功才执行
//    "dev":   "node watch.js &"                        ← & 并行（shell 语法）

// 3. npm 内置变量：
console.log('npm_config_user_agent:', process.env.npm_config_user_agent);
console.log('npm_lifecycle_event (当前 script 名):', process.env.npm_lifecycle_event);
console.log('npm_package_name:', process.env.npm_package_name);
console.log('npm_package_version:', process.env.npm_package_version);

// 4. 传参给 scripts 要用 -- 分隔：
//    npm run demo -- --watch
console.log('npm_config_argv 后面的自定义参数:', process.argv.slice(2));

// 试一试（在本模块目录）：
//   npm run demo
//   npm run demo -- hello world
console.log('\n→ 以上变量只有通过 npm run 执行才存在，直接 node 运行都是 undefined');
