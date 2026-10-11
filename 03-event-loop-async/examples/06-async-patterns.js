// 服务端常用的异步并发模式

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// 1. Promise.all：全部成功才算成功，一个失败全部完蛋
async function demoAll() {
  const t0 = Date.now();
  const [a, b, c] = await Promise.all([wait(100).then(() => 'A'), wait(100).then(() => 'B'), wait(100).then(() => 'C')]);
  console.log(`1. Promise.all: [${a},${b},${c}] 耗时 ${Date.now() - t0}ms（并行！不是 300ms）`);
}

// 2. Promise.allSettled：全部完成（无论成败），适合"多个独立操作互不影响"
async function demoAllSettled() {
  const results = await Promise.allSettled([
    wait(50).then(() => '成功'),
    wait(50).then(() => Promise.reject(new Error('失败了'))),
  ]);
  results.forEach((r, i) =>
    console.log(`   结果${i}:`, r.status === 'fulfilled' ? `值=${r.value}` : `错误=${r.reason.message}`)
  );
}

// 3. for...of + await：串行，写起来直觉但性能差，注意区分！
async function demoSerial() {
  const t0 = Date.now();
  for (const ms of [100, 100, 100]) {
    await wait(ms); // 依次等待，总耗时 300ms
  }
  console.log(`3. 串行 await 总耗时 ${Date.now() - t0}ms（对比 1 的 ~100ms）`);
}

// 4. 手写并发限流：服务端真实场景（比如批量调第三方 API，一次最多 3 个）
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const i = nextIndex++;
      results[i] = await fn(items[i], i);
    }
  }

  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

async function demoLimit() {
  const t0 = Date.now();
  const urls = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const results = await mapWithConcurrency(urls, 3, async (n) => {
    await wait(100); // 模拟请求
    return `resp-${n}`;
  });
  console.log(`4. 10 个任务、限流 3 并发，总耗时 ${Date.now() - t0}ms（≈400ms 而非 1000ms）`);
  console.log('   结果:', results.slice(0, 3).join(','), '...');
}

(async () => {
  await demoAll();
  console.log('2. Promise.allSettled:');
  await demoAllSettled();
  await demoSerial();
  await demoLimit();
})();
