// 工具层：body 解析（流）与 JSON 响应
// 知识点来源：模块 05（Stream 收集）+ 07（原生响应）

const MAX_BODY = 1024 * 64; // 64KB 上限：防御超大 body（DoS 基础姿势）

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    // 前置检查（省事且安全）
    const type = req.headers['content-type'] || '';
    if (!type.includes('application/json')) {
      resolve({});
      return;
    }

    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('请求体超过 64KB 限制'));
        req.destroy(); // 拒绝服务保护：立刻掐断
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        resolve({}); // 坏 JSON 当空处理（也可以选择 400）
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

module.exports = { readJsonBody, sendJson };
