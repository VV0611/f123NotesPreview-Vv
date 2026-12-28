---
---
// 免费名额的说法,整个站只在这里设定一次。
globalThis.FREE_TEXT = '{{ site.free_text }}'
globalThis.REGISTER_URL = '{{ site.register_url }}'
if (globalThis.document) for (const el of document.querySelectorAll('[data-free-until]')) el.textContent = FREE_TEXT
