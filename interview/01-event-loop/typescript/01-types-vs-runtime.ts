// TypeScript 加餐：类型不会改变事件循环
// 运行（Node 22.6+ 的原生类型擦除；本机 Node 26 可直接运行）：
//   node interview/01-event-loop/typescript/01-types-vs-runtime.ts
// 注意：Node 只是擦除类型，不做类型检查；类型检查请用 tsc --noEmit。

type User = {
  id: number;
  name: string;
};

function delay(ms: number): Promise<void> {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function getUser(): Promise<User> {
  await delay(0);
  return { id: 1, name: 'Ada' };
}

async function main(): Promise<void> {
  // await 的类型是 Awaited<Promise<User>>，也就是 User。
  const user: User = await getUser();
  console.log('user =', user.name);

  // then 的回调返回 string，所以 then 返回一个新的 Promise<string>。
  const labelPromise: Promise<string> = Promise.resolve(user.id).then(
    (id: number): string => `user-${id}`,
  );

  const label: string = await labelPromise;
  console.log('label =', label);
}

console.log('1 main 之前（同步）');
void main();
console.log('2 main 之后（同步）');

// 运行结果：
// 1 main 之前（同步）
// 2 main 之后（同步）
// user = Ada
// label = user-1
//
// 这里的类型标注全部会被擦除，执行时和去掉类型后的 JS 完全一样：
// 先同步打印 1、2，再等定时器完成，最后由微任务恢复 async 函数。
//
// TS 面试提醒：
// 1. 事件循环是运行时问题，类型系统不参与调度；
//    不要因为写了 Promise<number> 就认为 .then 回调会同步执行。
// 2. await 得到的是 Awaited<T>，它会递归展开 Promise 类型（TS 4.5+ 内置类型）。
// 3. 浏览器里 setTimeout 的返回类型通常按 number 处理；
//    Node 的 @types/node 里它是 NodeJS.Timeout。跨端代码用
//    ReturnType<typeof setTimeout> 表示“当前环境 setTimeout 的返回类型”。
