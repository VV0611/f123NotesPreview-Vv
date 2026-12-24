/* 进度:存在浏览器 localStorage。读完笔记占 1/3,圈圈题占 2/3。 */
(function () {
  var K = 'f3:';
  window.F3P = {
    read: function (slug, v) {
      if (v === undefined) { try { return localStorage.getItem(K + 'read:' + slug) === '1'; } catch (e) { return false; } }
      try { localStorage.setItem(K + 'read:' + slug, v ? '1' : '0'); } catch (e) {}
    },
    mcq: function (slug, v) {
      if (v === undefined) { try { return parseInt(localStorage.getItem(K + 'mcq:' + slug) || '0', 10) || 0; } catch (e) { return 0; } }
      try {
        var cur = parseInt(localStorage.getItem(K + 'mcq:' + slug) || '0', 10) || 0;
        if (v > cur) localStorage.setItem(K + 'mcq:' + slug, String(v));
      } catch (e) {}
    },
    chapterPct: function (c) {
      var r = window.F3P.read(c.slug) ? 1 / 3 : 0;
      var m = c.total ? (window.F3P.mcq(c.slug) / c.total) * (2 / 3) : 0;
      return Math.max(0, Math.min(1, r + m)) * 100;
    }
  };

  function bar(pct, label) {
    return '<span class="pbar" role="img" aria-label="' + label + ' ' + Math.round(pct) + '%">' +
           '<i style="width:' + pct + '%"></i></span>';
  }
  function avg(list) {
    if (!list.length) return 0;
    var s = 0;
    for (var i = 0; i < list.length; i++) s += window.F3P.chapterPct(list[i]);
    return s / list.length;
  }

  var raw = document.getElementById('catalog');
  if (!raw) return;
  var cat;
  try { cat = JSON.parse(raw.textContent); } catch (e) { return; }

  (cat.subjects || []).forEach(function (s) {
    var box = document.querySelector('[data-prog="' + s.id + '"]');
    if (!box || !s.chapters || !s.chapters.length) return;

    var rows = [['全科', avg(s.chapters)]];
    [1, 2, 3].forEach(function (f) {
      var ff = s.chapters.filter(function (c) { return c.form === f; });
      if (ff.length) rows.push(['Tingkatan ' + f, avg(ff)]);
    });

    box.innerHTML = rows.map(function (r) {
      return '<div><span>' + r[0] + '</span><span>' + Math.round(r[1]) + '%</span></div>' + bar(r[1], r[0]);
    }).join('');
  });
})();
