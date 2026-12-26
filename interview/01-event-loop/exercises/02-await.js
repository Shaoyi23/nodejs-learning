// 练习 2：async/await 和普通微任务的顺序
// 先预测，再运行：node interview/01-event-loop/exercises/02-await.js
// 答案和逐步解释在 ../solutions.md。

async function task(name) {
  console.log(`${name}: 同步部分`);
  await null;
  console.log(`${name}: await 之后`);
}

console.log('script start');

task('A');
Promise.resolve().then(() => console.log('then 1'));
task('B');

setTimeout(() => {
  console.log('timeout');
}, 0);

console.log('script end');
