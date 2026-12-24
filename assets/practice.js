// Practice views: objective questions, typed questions and the final paper. Needs app.js and catalog.js.
'use strict'
window.Practice = (() => {
  const { esc, put, get } = F3
  const L = ['A', 'B', 'C', 'D']
  // Question text may carry *italic* and **bold**.
  const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>')
  const hint = () => '<p class="savehint">答案和进度存在这台设备。换手机或清快取会归零。</p>'
  const dots = (list, at, cls) => `<div class="dots" role="group" aria-label="题号">${list.map((x, i) => `<button type="button" data-at="${i}" class="${cls(x)[0]}" aria-label="第 ${i + 1} 题，${cls(x)[1]}"${i === at ? ' aria-current="true"' : ''}>${i + 1}</button>`).join('')}</div>`
  const head = (x, i, all, ctx) => `<div class="where"><span>第 ${i + 1} 题，共 ${all} 题</span>${!/^\d/.test(x.s) ? `<span>${x.s}</span>` : `<a href="#${ctx.t}-bab${ctx.n}" data-sec="${esc(x.s)}">看 ${esc(x.s)} 笔记</a>`}</div>`
  const top = el => { if (el.getBoundingClientRect().top < 60) el.scrollIntoView({ block: 'start' }) }
  const focus = (el, sel) => el.querySelector(sel)?.focus({ preventScroll: true })

  /* ---------- objective ---------- */
  async function mcq(el, ctx) {
    const all = (await F3.content(ctx.ch)).mcq, ch = ctx.key
    const redo = new Set()                       // answered before, being answered again now
    const rec = x => redo.has(x.id) ? null : get('mcq', ch, x.id)
    const cls = x => { const r = rec(x); return r ? (r.ok ? ['ok', '答对'] : ['no', '答错']) : ['', '还没做'] }
    const firstOpen = () => all.findIndex(x => !rec(x))
    let at = firstOpen()                         // -1 shows the summary
    function draw() {
      if (at < 0) return summary()
      const x = all[at], r = rec(x)
      el.innerHTML = dots(all, at, cls) + `<section class="q">${head(x, at, all.length, ctx)}<h2 tabindex="-1">${rich(x.q)}</h2>
        <div class="opts">${x.o.map((o, i) => {
          const right = r && i === x.a, wrong = r && !r.ok && o === r.c
          return `<button type="button" data-pick="${i}" class="${right ? 'ok' : wrong ? 'no' : ''}"${r ? ' disabled' : ''}><b>${L[i]}</b><span>${rich(o)}</span>${right ? '<em>正确答案</em>' : wrong ? '<em>你的答案</em>' : ''}</button>`
        }).join('')}</div>
        <div role="status">${r ? `<div class="fb"><p class="h">${r.ok ? '答对了' : '答错了，正确答案是 ' + L[x.a]}</p><p>${rich(x.zh)}</p></div>` : ''}</div>
        <div class="acts">${r ? `<button type="button" class="btn1" data-next>${firstOpen() < 0 ? '看成绩' : '下一题'}</button>` : ''}</div></section>` + hint()
    }
    function summary() {
      const ok = all.filter(x => rec(x)?.ok).length, bad = all.length - ok
      el.innerHTML = dots(all, -1, cls) + `<section class="sum"><h2 tabindex="-1">${ok} / ${all.length} 题答对</h2><p>${bad ? `还有 ${bad} 题答错，点红色题号可以看解释。` : '全部答对。'}</p>
        <div class="acts"><a class="${bad ? 'btn2' : 'btn1'}" href="#${ctx.t}-bab${ctx.n}${F3.vip ? '-tulis">写简答题' : '">回去看笔记'}</a>${bad ? '<button type="button" class="btn1" data-redo="bad">重做错题</button>' : ''}<button type="button" class="btn2" data-redo="all">全部重做</button></div></section>` + hint()
    }
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return
      const d = b.dataset
      if (d.pick) {
        const x = all[at]; redo.delete(x.id)
        put('mcq', ch, x.id, { c: x.o[+d.pick], ok: +d.pick === x.a ? 1 : 0 }); draw(); focus(el, '[data-next]')
      } else if ('next' in d) { let i = all.findIndex((x, j) => j > at && !rec(x)); at = i < 0 ? firstOpen() : i; draw(); top(el); focus(el, 'h2') }
      else if (d.at) { at = +d.at; draw(); focus(el, 'h2') }
      else if (d.redo) { for (const x of all) if (d.redo === 'all' || !rec(x)?.ok) redo.add(x.id); at = firstOpen(); draw(); top(el) }
    }
    draw(); return draw
  }

  /* ---------- typed ---------- */
  // s: 0 draft, 1 compared with the answer, 2 right, 3 partly right, 4 practise again
  async function typed(el, ctx) {
    const ch = ctx.key, full = await F3.answers(ch)
    if (!full || !full.list?.length) throw Object.assign(new Error('locked'), { lock: 'vip' })
    const all = full.list
    const rec = x => get('wr', ch, x.id)
    const cls = x => ({ 1: ['mid', '写了'], 2: ['ok', '会了'], 3: ['mid', '差一点'], 4: ['no', '要再练'] })[rec(x)?.s] || ['', '还没写完']
    const firstOpen = () => all.findIndex(x => !(rec(x)?.s > 0))
    let at = Math.max(firstOpen(), 0), timer = 0, pending = null
    const flush = () => { clearTimeout(timer); if (pending) { const p = pending; pending = null; put('wr', ch, p.id, p.v) } }
    function draw() {
      const x = all[at], r = rec(x), done = r?.s > 0
      el.innerHTML = dots(all, at, cls) + `<section class="q">${head(x, at, all.length, ctx)}<h2 id="wq" tabindex="-1">${rich(x.q)}</h2>
        <textarea id="ans" aria-labelledby="wq" maxlength="4000" placeholder="${ctx.key.startsWith('bi-') ? '用英文写你的答案' : '用马来文写你的答案'}"></textarea><p class="saved" id="saved" role="status">${r?.x ? '上次写的答案已经放回来了。' : ''}</p>
        <div class="acts"${done ? ' hidden' : ''}><button type="button" class="btn1" data-check>写好了，对答案</button></div>
        ${done ? `<div class="fb"><p class="h">参考答案</p><p>${rich(full.wr[x.id].ans)}</p>${full.wr[x.id].zh ? `<p>${rich(full.wr[x.id].zh)}</p>` : ''}</div>
        <p style="margin:18px 0 0;font-weight:700">跟参考答案比，你写得怎样？</p>
        <div class="acts" role="group" aria-label="自己评分">${[[2, '会了'], [3, '差一点'], [4, '要再练']].map(([s, w]) => `<button type="button" class="btn2" data-self="${s}" aria-pressed="${r.s === s}">${w}</button>`).join('')}</div>
        <div class="acts"><button type="button" class="btn1" data-next>${firstOpen() < 0 && at === all.length - 1 ? '回到第 1 题' : '下一题'}</button></div>` : ''}</section>` + hint()
      const ta = el.querySelector('#ans'); ta.value = r?.x || ''
      ta.oninput = () => {
        pending = { id: x.id, v: { x: ta.value, s: rec(x)?.s || 0 } }
        clearTimeout(timer); timer = setTimeout(() => { flush(); el.querySelector('#saved').textContent = '已保存' }, 700)
      }
      ta.onblur = flush
    }
    addEventListener('pagehide', flush)
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return
      const d = b.dataset, x = all[at]; flush()
      if ('check' in d) {
        const t = el.querySelector('#ans').value.trim()
        if (!t) { el.querySelector('#saved').textContent = '先写一点，写关键词也可以。'; return focus(el, '#ans') }
        put('wr', ch, x.id, { x: t, s: 1 }); draw(); focus(el, '[data-self]')
      } else if (d.self) { put('wr', ch, x.id, { x: rec(x).x, s: +d.self }); draw(); focus(el, '[data-next]') }
      else if ('next' in d) { at = (at + 1) % all.length; draw(); top(el); focus(el, 'h2') }
      else if (d.at) { at = +d.at; draw(); focus(el, 'h2') }
    }
    draw(); return () => { if (!pending && document.activeElement !== el.querySelector('#ans')) draw() }
  }

  /* ---------- final paper ---------- */
  function stim(s) {
    if (!s) return ''
    const c = s.content
    const inner = s.type === 'quote' ? `<i>${rich(c)}</i>`
      : s.type === 'flow' ? `<div class="flow">${c.map(x => `<span>${rich(x)}</span>`).join('→')}</div>`
      : s.type === 'table' ? `<table><tr>${c[0].map(x => `<th>${rich(x)}</th>`).join('')}</tr>${c.slice(1).map(r => `<tr>${r.map(x => `<td>${rich(x)}</td>`).join('')}</tr>`).join('')}</table>`
      : s.type === 'rom' ? `<ol>${c.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`
      : `<ul>${c.map(x => `<li>${rich(x)}</li>`).join('')}</ul>`
    return `<div class="stim">${inner}</div>`
  }
  async function final(el, ctx) {
    const all = await F3.content(ctx.ch), ch = ctx.key
    const ans = x => get('fin', ch, String(x.no))?.c || '', res = () => get('fin', ch, 'r')
    let sure = false
    function draw() {
      const done = !!res()?.v, n = all.filter(ans).length
      el.innerHTML = (done ? `<section class="sum"><h2 tabindex="-1">${res().n} / ${all.length} 分</h2><p>最高 ${res().s} 分。答错的题下面有解释。</p><div class="acts"><button type="button" class="btn1" data-again>再考一次</button></div></section>` : `<p>${all.length} 题，每题 1 分。做到一半可以离开，答案会留着。交卷后才看到对错。</p>`)
        + all.map(x => {
          const a = ans(x), good = a === x.jawapan
          return `<section class="fq" id="f${x.no}">${x.stimulus?.type === 'rom' ? '' : stim(x.stimulus)}<h3>${x.no}. ${rich(x.soalan)}</h3>${x.stimulus?.type === 'rom' ? stim(x.stimulus) : ''}
          <div class="opts" role="group" aria-label="第 ${x.no} 题">${L.map(l => {
            const right = done && l === x.jawapan, wrong = done && l === a && !good
            return `<button type="button" data-no="${x.no}" data-l="${l}" class="${right ? 'ok' : wrong ? 'no' : !done && l === a ? 'pick' : ''}" aria-pressed="${l === a}"${done ? ' disabled' : ''}><b>${l}</b><span>${rich(x.pilihan[l])}</span>${right ? '<em>正确答案</em>' : wrong ? '<em>你的答案</em>' : ''}</button>`
          }).join('')}</div>${done && !good ? `<div class="fb"><p class="h">${a ? '答错了' : '没有作答'}，Bab ${x.bab}</p><p>${rich(x.penerangan_zh)}</p></div>` : ''}</section>`
        }).join('') + (done ? '' : `<div class="submit"><span id="cnt" role="status">已答 ${n} / ${all.length}</span><button type="button" class="btn1" data-submit>交卷</button></div>`) + hint()
    }
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return
      const d = b.dataset
      if (d.l) {
        put('fin', ch, d.no, { c: d.l }); sure = false
        for (const o of b.parentElement.children) { const on = o === b; o.className = on ? 'pick' : ''; o.setAttribute('aria-pressed', on) }
        el.querySelector('#cnt').textContent = `已答 ${all.filter(ans).length} / ${all.length}`
        el.querySelector('[data-submit]').textContent = '交卷'
      } else if ('submit' in d) {
        const left = all.filter(x => !ans(x))
        if (left.length && !sure) { sure = true; el.querySelector('#cnt').textContent = `还有 ${left.length} 题没答，从第 ${left[0].no} 题开始。`; b.textContent = '还是要交卷'; return }
        const n = all.filter(x => ans(x) === x.jawapan).length
        put('fin', ch, 'r', { v: 1, n, s: Math.max(n, res()?.s || 0) }); draw(); scrollTo(0, 0); focus(el, 'h2')
      } else if ('again' in d) {
        const best = res()?.s || 0
        for (const x of all) if (ans(x)) put('fin', ch, String(x.no), { c: '' })
        put('fin', ch, 'r', { v: 0, n: 0, s: best }); sure = false; draw(); scrollTo(0, 0)
      }
    }
    draw(); return draw
  }
  return { mcq, typed, final }
})()
