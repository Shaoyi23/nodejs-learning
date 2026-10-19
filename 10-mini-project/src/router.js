// 路由层：method + pathname → handler 的映射表 + 404 兜底
// 知识点来源：模块 07（手写路由）+ 05（body 流解析）

const { readJsonBody, sendJson } = require('./utils');
const store = require('./store');
const audit = require('./audit');

// 路由表：比 if-else 链更可维护的写法
const routes = [
  {
    method: 'GET',
    pattern: /^\/api\/todos$/,
    handler: async (req, res, { query }) => {
      let todos = await store.all();

      if (query.get('done') !== null) {
        todos = todos.filter((t) => t.done === (query.get('done') === 'true'));
      }
      const q = query.get('q');
      if (q) {
        todos = todos.filter((t) => t.title.includes(q));
      }
      sendJson(res, 200, { data: todos, total: todos.length });
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/stats$/,
    handler: async (req, res) => {
      const todos = await store.all();
      sendJson(res, 200, {
        total: todos.length,
        done: todos.filter((t) => t.done).length,
        open: todos.filter((t) => !t.done).length,
      });
    },
  },
  {
    method: 'POST',
    pattern: /^\/api\/todos$/,
    handler: async (req, res) => {
      const body = await readJsonBody(req);
      if (!body.title || typeof body.title !== 'string') {
        sendJson(res, 400, { error: 'title 必填且为字符串' });
        return;
      }
      const created = await store.insert({ title: body.title.slice(0, 200), done: false, tags: Array.isArray(body.tags) ? body.tags : [] });
      audit.log('create', `todo(${created.id}) "${created.title}"`);
      sendJson(res, 201, created);
    },
  },
  {
    method: 'GET',
    pattern: /^\/api\/todos\/([\w-]+)$/,
    handler: async (req, res, { params }) => {
      const todo = await store.find(params[1]);
      todo ? sendJson(res, 200, todo) : sendJson(res, 404, { error: `todo ${params[1]} 不存在` });
    },
  },
  {
    method: 'PATCH',
    pattern: /^\/api\/todos\/([\w-]+)$/,
    handler: async (req, res, { params }) => {
      const body = await readJsonBody(req);
      // 白名单字段过滤（模块 08 练习 2 的原生实现）
      const patch = {};
      if (body.title !== undefined) patch.title = String(body.title).slice(0, 200);
      // 不要用 Boolean(value) 做输入校验：Boolean('false') === true。
      if (body.done !== undefined) {
        if (typeof body.done !== 'boolean') {
          sendJson(res, 400, { error: 'done 必须是布尔值' });
          return;
        }
        patch.done = body.done;
      }
      if (body.tags !== undefined) patch.tags = Array.isArray(body.tags) ? body.tags : [];

      const updated = await store.update(params[1], patch);
      updated ? (audit.log('update', `todo(${params[1]})`), sendJson(res, 200, updated)) : sendJson(res, 404, { error: 'not found' });
    },
  },
  {
    method: 'DELETE',
    pattern: /^\/api\/todos\/([\w-]+)$/,
    handler: async (req, res, { params }) => {
      const ok = await store.remove(params[1]);
      if (ok) audit.log('delete', `todo(${params[1]})`);
      sendJson(res, ok ? 200 : 404, ok ? { ok: true } : { error: 'not found' });
    },
  },
];

// ---- 分发器 ----
async function route(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const match = (pattern) => url.pathname.match(pattern);

  for (const r of routes) {
    if (req.method !== r.method) continue;
    const m = match(r.pattern);
    if (m) {
      await r.handler(req, res, { params: m, query: url.searchParams });
      return;
    }
  }

  // 兜底 404
  sendJson(res, 404, { error: `路由不存在: ${req.method} ${url.pathname}` });
}

module.exports = { route };
