// 实战：JSON 文件持久化 —— 不用数据库的轻量存储方案
// 这是小型工具、demo 项目的常见选型；模块 10 的实战项目直接基于它

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

class JsonStore {
  #file;
  #data = null;

  constructor(filename) {
    // 以脚本位置为锚点，避免 cwd 依赖（模块 06 讲过的坑）
    this.#file = path.join(__dirname, 'data', filename);
  }

  // 惰性加载 + 缓存到内存（写穿策略：每次写都同步落盘）
  async #load() {
    if (this.#data) return this.#data;
    try {
      const raw = await fs.readFile(this.#file, 'utf8');
      this.#data = JSON.parse(raw);
    } catch (err) {
      if (err.code === 'ENOENT') {
        this.#data = []; // 首次运行，文件不存在 → 初始化
      } else if (err instanceof SyntaxError) {
        throw new Error(`存储文件损坏（JSON 解析失败）: ${this.#file}`);
      } else {
        throw err;
      }
    }
    return this.#data;
  }

  async #persist() {
    // 先写临时文件再改名 —— 原子写入，防止写一半崩溃导致文件损坏
    const tmp = `${this.#file}.${crypto.randomUUID()}.tmp`;
    await fs.mkdir(path.dirname(this.#file), { recursive: true });
    await fs.writeFile(tmp, JSON.stringify(this.#data, null, 2));
    await fs.rename(tmp, this.#file);
  }

  async all() {
    return this.#load();
  }

  async find(id) {
    const data = await this.#load();
    return data.find((item) => item.id === id) || null;
  }

  async insert(item) {
    const data = await this.#load();
    const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...item };
    data.push(record);
    await this.#persist();
    return record;
  }

  async update(id, patch) {
    const data = await this.#load();
    const idx = data.findIndex((item) => item.id === id);
    if (idx === -1) return null;
    // 不允许改 id
    const { id: _ignored, ...safePatch } = patch;
    data[idx] = { ...data[idx], ...safePatch, updatedAt: new Date().toISOString() };
    await this.#persist();
    return data[idx];
  }

  async remove(id) {
    const data = await this.#load();
    const idx = data.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    data.splice(idx, 1);
    await this.#persist();
    return true;
  }
}

// ---- 使用演示 ----
async function main() {
  const store = new JsonStore('users.json');

  const alice = await store.insert({ name: 'Alice', role: 'admin' });
  const bob = await store.insert({ name: 'Bob', role: 'user' });
  console.log('插入:', alice, bob);

  await store.update(alice.id, { role: 'superadmin' });
  console.log('更新后:', await store.find(alice.id));

  console.log('当前所有记录:', (await store.all()).length, '条');
  console.log('存储位置: 06-file-system/examples/data/users.json（打开看看）');

  await store.remove(bob.id);
  console.log('删除 Bob 后剩:', (await store.all()).length, '条');
}

main().catch(console.error);

// 思考这个方案的边界：
// 1. 并发写：两个进程同时写会互相覆盖（单进程内没问题）
// 2. 数据量大：全量加载全量写入，> 几万条就该换 SQLite
// 3. 但对 todo list / 配置 / 缓存这类场景，它简单、可靠、零依赖
