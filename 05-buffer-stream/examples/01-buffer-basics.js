// Buffer 基础：Node 里二进制数据的标准容器

// 1. 创建 Buffer 的三种正道（new Buffer() 已废弃，别用）
const buf1 = Buffer.from('hello');            // 从字符串创建（UTF-8）
const buf2 = Buffer.from([104, 105]);          // 从字节数组
const buf3 = Buffer.alloc(8);                  // 分配 8 字节，用 0 填充
const unsafe = Buffer.allocUnsafe(8);          // 分配但不初始化（快但内容是旧数据！）

console.log('buf1:', buf1);              // <Buffer 68 65 6c 6c 6f>
console.log('buf2:', buf2.toString());    // 'hi'
console.log('buf3:', buf3);              // <Buffer 00 00 00 00 00 00 00 00>
console.log('allocUnsafe 内容不可控:', unsafe.includes(0) || '可能包含任何东西');

// 2. ⭐ 中文的坑：字符串长度 ≠ 字节数
const zh = '你好';
console.log('\n"你好".length =', zh.length);            // 2（JS 按 UTF-16 码元算）
console.log('Buffer.from("你好").length =', Buffer.from(zh).length); // 6（UTF-8 每个汉字 3 字节）
// 写日志按字节限长、数据库 VARCHAR(n) 语义、HTTP Content-Length —— 都会遇到这个差异

// 3. Buffer 和字符串互转（编码是关键参数）
const b = Buffer.from('node 学习');
console.log('\nutf8 解码:', b.toString('utf8'));  // node 学习
console.log('hex 编码:', b.toString('hex'));    // 6e6f6465...
console.log('base64:', b.toString('base64'));  // 5b6q55...

// 4. 定长、可下标访问、可以改
const mut = Buffer.from('abcd');
mut[0] = 65; // 'A'
console.log('\n改第一个字节后:', mut.toString()); // Abcd
// Buffer 更像 Uint8Array：定长，不能 push（和 JS 数组最大的不同）

// 5. 拼接：静态方法（而不是数组方法）
const merged = Buffer.concat([Buffer.from('foo'), Buffer.from('bar')]);
console.log('拼接:', merged.toString()); // foobar

// 6. 截断中文的坑（真实生产 bug 的样子）
const truncated = Buffer.from('前端开发').subarray(0, 4); // 只取前 4 字节
console.log('\n截断 4 字节后 toString:', truncated.toString('utf8')); // �端 开 前一个字被腰斩
// 原因：'前' 占 3 字节，第 4 字节是 '端' 的一部分，硬切开就乱码
