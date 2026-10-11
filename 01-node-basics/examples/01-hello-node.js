// 最小程序：在浏览器里你至少需要一个 HTML 文件，在 Node 里一个 JS 文件就是全部

console.log('Hello from Node.js!');

// 浏览器的全局对象是 window，Node 里没有 DOM，全局对象是 globalThis
console.log('typeof window:', typeof window);        // undefined
console.log('typeof document:', typeof document);    // undefined
console.log('typeof globalThis:', typeof globalThis); // object（两个环境都有它）

// globalThis 上挂的这些是 Node 独有的
console.log('typeof process:', typeof process); // object
console.log('typeof Buffer:', typeof Buffer);  // function（模块 05 细讲）

// 你熟悉的 setTimeout/setInterval 在 Node 里也有，但它们是 Node 自己实现的，不是浏览器的
console.log('setTimeout 是全局的:', typeof setTimeout === 'function'); // true
