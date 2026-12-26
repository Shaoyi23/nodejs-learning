// 练习 1：先预测输出，不要运行！
// 写完之后再运行：node interview/01-event-loop/exercises/01-warm-up.js
// 答案和逐步解释在 ../solutions.md（先别急着看）。

console.log('1');

setTimeout(() => {
  console.log('2');
}, 0);

Promise.resolve().then(() => {
  console.log('3');
  queueMicrotask(() => {
    console.log('4');
  });
});

queueMicrotask(() => {
  console.log('5');
});

console.log('6');
