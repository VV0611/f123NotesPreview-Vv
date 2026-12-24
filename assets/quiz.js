/* 圈圈题:点选 → 马上显示对错 + 华语解释 */
(function () {
  var holder = document.getElementById('quiz');
  var raw = document.getElementById('mcq-data');
  if (!holder || !raw) return;

  var items;
  try { items = JSON.parse(raw.textContent); } catch (e) { return; }
  if (!Array.isArray(items) || !items.length) return;

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var answered = 0, correct = 0;

  var bar = document.createElement('div');
  bar.className = 'qbar';
  bar.innerHTML = '<span class="qcount">共 ' + items.length + ' 题</span>' +
                  '<span class="qscore" aria-live="polite">答对 <b>0</b> / <i>0</i></span>';
  holder.appendChild(bar);
  var scoreB = bar.querySelector('.qscore b');
  var scoreI = bar.querySelector('.qscore i');

  items.forEach(function (item, idx) {
    var q = document.createElement('div');
    q.className = 'q';

    var head = document.createElement('p');
    head.className = 'qnum';
    head.textContent = '第 ' + (idx + 1) + ' 题' + (item.s ? '  ·  ' + item.s : '');
    q.appendChild(head);

    var stem = document.createElement('h3');
    stem.innerHTML = mdLite(item.q);
    q.appendChild(stem);

    var opts = document.createElement('div');
    opts.className = 'opts';

    var done = false;
    (item.o || []).forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<b>' + LETTERS[i] + '</b><span>' + mdLite(text) + '</span>';
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        answered++;
        var right = (i === item.a);
        if (right) correct++;
        scoreB.textContent = correct;
        scoreI.textContent = answered;
        if (window.F3P) window.F3P.mcq(holder.dataset.storekey, answered);

        Array.prototype.forEach.call(opts.children, function (el, j) {
          el.disabled = true;
          if (j === item.a) el.classList.add('ok');
          else if (j === i) el.classList.add('no');
        });

        var fb = document.createElement('div');
        fb.className = 'fb ' + (right ? 'fb-ok' : 'fb-no');
        var h = right ? '✅ 答对了' : '❌ 答错了 — 正确答案是 ' + LETTERS[item.a];
        fb.innerHTML = '<p class="h">' + h + '</p>' +
                       (item.zh ? '<p>' + mdLite(item.zh) + '</p>' : '');
        q.appendChild(fb);
      });
      opts.appendChild(b);
    });

    q.appendChild(opts);
    holder.appendChild(q);
  });

  /* 只处理 *斜体* 和 **粗体**,其余当纯文字 */
  function mdLite(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  }

  /* 笔记 / 圈圈题 切换 */
  var tabs = document.querySelectorAll('.tab');
  Array.prototype.forEach.call(tabs, function (t) {
    t.addEventListener('click', function () {
      Array.prototype.forEach.call(tabs, function (o) {
        var on = (o === t);
        o.setAttribute('aria-pressed', on ? 'true' : 'false');
        var pane = document.getElementById('pane-' + o.dataset.pane);
        if (pane) pane.hidden = !on;
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* 「标记读完」 */
  var box = document.querySelector('.endread');
  if (box && window.F3P) {
    var slug = box.dataset.chapter;
    var draw = function () {
      var on = window.F3P.read(slug);
      box.innerHTML = '<p>' + (on ? '这章笔记读完了 ✅' : '读完这章了吗?') + '</p>' +
        '<div class="acts"><button type="button" class="btn ' + (on ? 'btn-line' : 'btn-c') + '" id="readbtn">' +
        (on ? '取消标记' : '标记读完') + '</button>' +
        '<button type="button" class="btn ' + (on ? 'btn-c' : 'btn-line') + '" id="toquiz">做这章的圈圈题</button></div>';
      document.getElementById('readbtn').onclick = function () { window.F3P.read(slug, !on); draw(); };
      document.getElementById('toquiz').onclick = function () {
        var t = document.querySelector('.tab[data-pane="quiz"]');
        if (t) t.click();
      };
    };
    draw();
  }
})();