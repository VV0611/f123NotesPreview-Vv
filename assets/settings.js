---
---
// 免费注册截止日,整个站只在这里设定一次。
globalThis.FREE_UNTIL = '{{ site.free_until }}'
globalThis.FREE_UNTIL_TEXT = FREE_UNTIL.slice(0, 10).split('-').map(Number).reduce((s, n, i) => s + n + [' 年 ', ' 月 ', ' 日'][i], '')
if (globalThis.document) for (const el of document.querySelectorAll('[data-free-until]')) el.textContent = FREE_UNTIL_TEXT
