// fs 基础：现代 Promise 风格全流程

const fs = require('node:fs/promises');
const path = require('node:path');

async function main() {
  const workdir = path.join(__dirname, 'demo-workdir');

  // 1. 建目录（recursive: true 等价于 mkdir -p，已存在也不报错）
  await fs.mkdir(workdir, { recursive: true });
  console.log('✓ 目录已创建:', workdir);

  // 2. 写文件
  const file = path.join(workdir, 'notes.md');
  await fs.writeFile(file, '# 笔记\n第一行内容\n');
  console.log('✓ 写入 notes.md');

  // 追加内容（不覆盖）
  await fs.appendFile(file, '追加的一行\n');
  console.log('✓ 追加了一行');

  // 3. 读文件 —— ⭐ 注意 encoding 参数，不加会返回 Buffer！
  const text = await fs.readFile(file, 'utf8');
  console.log('\n--- 文件内容 ---');
  console.log(text);

  const raw = await fs.readFile(file); // 不传 encoding
  console.log('不传 encoding 得到 Buffer:', raw.constructor.name); // Buffer

  // 4. 列目录 + 区分文件/目录
  await fs.mkdir(path.join(workdir, 'subdir'));
  const entries = await fs.readdir(workdir, { withFileTypes: true });
  console.log('\n目录内容:');
  for (const entry of entries) {
    console.log(`  ${entry.isDirectory() ? '[目录]' : '[文件]'} ${entry.name}`);
  }

  // 5. 文件元信息
  const stat = await fs.stat(file);
  console.log('\nnodes.md 元信息: 大小=', stat.size, '字节, mtime=', stat.mtime.toISOString());

  // 6. 改名 & 删除
  await fs.rename(file, path.join(workdir, 'notes-renamed.md'));
  console.log('✓ 改名 notes.md → notes-renamed.md');

  await fs.rm(workdir, { recursive: true, force: true });
  console.log('✓ 整个演示目录已删除（recursive 删目录树）');

  // 7. 正确的"存在性检查"姿势：不要 existsSync，直接试 + 捕获
  try {
    await fs.readFile(path.join(workdir, 'notes-renamed.md'), 'utf8');
  } catch (err) {
    console.log('读取已删除的文件:', err.code, '← 依据 code 而非事先检查，无竞争条件');
  }
}

main().catch((err) => {
  console.error('出错了:', err);
  process.exit(1);
});
