// 数据层：JSON 文件持久化
// 知识点来源：模块 06（fs/path/原子写入）+ 模块 03（async 模式）

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_FILE = process.env.TODO_DATA_FILE || path.join(__dirname, '..', 'data', 'todos.json');

let cache = null; // 内存缓存
let writeQueue = Promise.resolve(); // 写队列：把并发写串行化（进阶挑战 2 的答案）

async function load() {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') cache = [];
    else if (err instanceof SyntaxError) {
      console.warn('存储文件损坏，重置为空（生产应备份而不是静默重置！）');
      cache = [];
    } else throw err;
  }
  return cache;
}

function persist() {
  // 串行化写：后来的写排到队列尾部，避免并发写互相覆盖
  const write = async () => {
    const tmp = `${DATA_FILE}.${crypto.randomUUID()}.tmp`;
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(tmp, JSON.stringify(cache, null, 2));
    await fs.rename(tmp, DATA_FILE); // 原子替换：不会出现写一半的损坏文件
  };
  const task = writeQueue.then(write);
  // 某次写失败不能让队列永久保持 rejected，后续写仍有机会成功；当前调用仍会收到错误。
  writeQueue = task.catch(() => {});
  return task;
}

async function all() {
  return load();
}

async function find(id) {
  return (await load()).find((t) => t.id === id) || null;
}

async function insert(item) {
  const todos = await load();
  const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...item };
  todos.push(record);
  await persist();
  return record;
}

async function update(id, patch) {
  const todos = await load();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  todos[idx] = { ...todos[idx], ...patch, updatedAt: new Date().toISOString() };
  await persist();
  return todos[idx];
}

async function remove(id) {
  const todos = await load();
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  todos.splice(idx, 1);
  await persist();
  return true;
}

module.exports = { all, find, insert, update, remove };
