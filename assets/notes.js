/* 把 ⭐ / ⚠ / 💡 开头的段落包成彩色框,表格加外框 —— 跟原版 decorate() 一样 */
(function () {
  var doc = document.querySelector('.note-body');
  if (!doc) return;

  // 表格外框
  Array.prototype.forEach.call(doc.querySelectorAll('table'), function (t) {
    if (t.parentElement && t.parentElement.classList.contains('tw')) return;
    var w = document.createElement('div');
    w.className = 'tw';
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
  });

  // 彩色框:段落 + 紧跟在后面的 list(⭐ 还会收下表格)
  var kinds = [['⭐', 'tip'], ['⚠', 'warn'], ['💡', 'idea']];
  Array.prototype.forEach.call(doc.children, function () {});
  var ps = Array.prototype.filter.call(doc.children, function (el) {
    return el.tagName === 'P';
  });

  ps.forEach(function (p) {
    var tx = (p.textContent || '').trim();
    var k = null;
    for (var i = 0; i < kinds.length; i++) {
      if (tx.indexOf(kinds[i][0]) === 0) { k = kinds[i][1]; break; }
    }
    if (!k) return;

    var box = document.createElement('div');
    box.className = 'box ' + k;
    p.parentNode.insertBefore(box, p);
    box.appendChild(p);

    var nx = box.nextElementSibling;
    while (nx && (/^(UL|OL)$/.test(nx.tagName) ||
                  (k === 'tip' && nx.classList && nx.classList.contains('tw')))) {
      var after = nx.nextElementSibling;
      box.appendChild(nx);
      nx = after;
    }
  });
})();
