# 02 · 模块系统：CommonJS 与 ESM

前端写 React（Vite/Webpack 环境）默认就是 ESM，但 Node 世界里 **CommonJS（CJS）依然是存量主流**——老项目、教程、npm 上的大量包都还在用 `require`。两套系统你都必须能读能写，还要理解互操作规则。

## 一图流决策

```
package.json 有 "type": "module"？
├── 有 → 所有 .js 按 ESM 解析（import/export）
└── 没有 → 所有 .js 按 CJS 解析（require/module.exports）
     （文件级覆盖：.mjs 强制 ESM，.cjs 强制 CJS）
```

## 两套系统对照

```js
// CommonJS (cjs)                    // ES Modules (esm)
const fs = require('fs');            import fs from 'node:fs';
const { join } = require('path');    import { join } from 'node:path';

module.exports = { add };           export const add = (a, b) => a + b;
module.exports = function () {};     export default function () {};
exports.foo = 1;                     export { foo };
```

关键差异（面试高频）：

| | CommonJS | ESM |
|---|---|---|
| 加载时机 | 运行时，同步加载（会阻塞） | 编译期静态分析（支持 tree-shaking） |
| 导出的是什么 | `module.exports` 对象的引用；对象属性可变，原始值解构是当时的值 | 导出绑定由模块管理，导入侧只读 |
| 顶层 await | 不支持 | 支持 |
| `require` 模块不存在 | 运行到才抛错 | import 阶段就抛错 |
| `__dirname` | 自带 | 没有，需从 `import.meta.url` 推导 |

## 本模块示例

```bash
cd 02-modules/examples

# CJS 全流程
node cjs-demo/main.js

# ESM 全流程（package.json 里声明了 type:module）
node esm-demo/main.mjs
```

## Node 查找模块的规则（面试题）

简化的 `require('xxx')` 查找过程（具体规则还有条件导出、`exports` 等细节）：

1. **内置模块**：`fs`、`path`、`http`…（新代码推荐 `node:` 前缀，如 `require('node:fs')`）
2. **相对/绝对路径**：`./xxx`、`../xxx` 或绝对路径。扩展名省略时会按 Node 的文件解析规则尝试；目录解析还涉及 `package.json` 与 `index` 回退（新代码建议写清文件扩展名）
3. **node_modules**：从当前目录逐级向上找 `node_modules/xxx`，一直到根目录——这就是为什么"最近的优先"，以及为什么嵌套依赖能装两份不同版本
4. 都找不到 → `MODULE_NOT_FOUND` 错误。ESM 使用不同的解析规则，不能把 CJS 的查找顺序直接套过去。

> 重要纠正：CJS 的 `module.exports = { count, increment }` 创建了一个对象，其中 `count` 属性拿到当时的数字。之后模块内部变量变化不会自动改这个属性；若导出对象本身的属性被修改，调用方通过共享对象引用能观察到变化。看 `counter.js` 时先预测输出，再运行验证。

推荐阅读：执行 `npm ls <包名>` 观察依赖树，理解幽灵依赖（phantom dependencies）问题——你没声明却 import 了的包，装在依赖的 node_modules 里，一旦人家升级就崩。**pnpm 默认防幽灵依赖，你平时用 pnpm 的话已经受益其中。**

## package.json 字段速查（挑前端不熟的）

```jsonc
{
  "type": "module",          // 决定 .js 的模块系统
  "main": "./dist/cjs.js",   // CJS 入口（给 require 用）
  "module": "./dist/esm.js", // 打包器（Vite/Webpack）优先用
  "exports": {              // 现代方式：精确控制每个子路径导出什么
    ".": { "import": "./esm/index.mjs", "require": "./cjs/index.cjs" },
    "./utils": "./esm/utils.mjs"
  },
  "engines": { "node": ">=20" },  // 声明 Node 版本要求
  "files": ["dist"]              // npm publish 时只包含的目录
}
```

## 练习

1. 在 `cjs-demo` 里新增 `circle.js`，导出 `area(r)` 和 `Circumference(r)`，用 `module.exports` 对象和 `exports.area = ...` 两种写法各实现一遍。
2. 亲手踩一次坑：在 `cjs-demo/bug.js` 里写 `exports = { a: 1 }` 然后 require 它，解释为什么拿到的是空对象（提示：`exports` 和 `module.exports` 的指向关系）。
3. 在 `esm-demo` 里写一个 `math.mjs`，同时有 named export 和 default export，在 `main.mjs` 里两种方式都导入一次。
4. 思考题：为什么 `__dirname` 在 ESM 里不存在，要改用 `import.meta.url`？
