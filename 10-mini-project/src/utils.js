// 工具层：body 解析（流）与 JSON 响应
// 知识点来源：模块 05（Stream 收集）+ 07（原生响应）

const MAX_BODY = 1024 * 64; // 64KB 上限：防御超大 body（DoS 基础姿势）

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    // 前置检查（省事且安全）
    const type = req.headers['content-type'] || '';
    const mediaType = type.split(';', 1)[0].trim().toLowerCase();
    if (mediaType !== 'application/json' && !mediaType.endsWith('+json')) {
      resolve({});
      return;
    }

    let size = 0;
    const chunks = [];
    let tooLarge = false;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        tooLarge = true;
        return;
      }
      if (!tooLarge) chunks.push(chunk);
    });
    req.on('end', () => {
      if (tooLarge) {
        const error = new Error('请求体超过 64KB 限制');
        error.statusCode = 413;
        reject(error);
        return;
      }
      if (chunks.length === 0) return resolve({});
      try {
        const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        if (body === null || Array.isArray(body) || typeof body !== 'object') {
          const error = new Error('JSON 请求体必须是对象');
          error.statusCode = 400;
          reject(error);
          return;
        }
        resolve(body);
      } catch {
        const error = new Error('JSON 格式无效');
        error.statusCode = 400;
        reject(error);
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
