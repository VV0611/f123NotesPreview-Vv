// 进度储存,给每一页共用。
// 这是免费试看站,没有登入/同步 —— 记录只存在这台设备的 localStorage。
'use strict'
window.F3 = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

  /* ---------- storage ---------- */
  const mem = {}
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return mem[k] ?? null } },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
  }
  const KINDS = ['read', 'mcq', 'wr', 'fin']
  const blank = () => ({ read: {}, mcq: {}, wr: {}, fin: {} })
  function merge(into, from) {
    for (const k of KINDS) for (const [ch, items] of Object.entries(from?.[k] || {})) {
      const dst = (into[k] ??= {})[ch] ??= {}
      for (const [id, v] of Object.entries(items)) if (!dst[id] || (v.t || 0) > (dst[id].t || 0)) dst[id] = v
    }
    return into
  }

  const KEY = 'f3:guest'
  let state = merge(blank(), ls.get(KEY))
  const subs = new Set()
  const emit = () => subs.forEach(f => f())

  function put(kind, ch, id, val) {
    const one = { [kind]: { [ch]: { [id]: { ...val, t: Date.now() } } } }
    state = merge(merge(blank(), ls.get(KEY)), state)   // 别的分页可能也存过
    merge(state, one)
    ls.set(KEY, state)
    emit()
  }
  const get = (kind, ch, id) => state[kind]?.[ch]?.[id]
  addEventListener('storage', e => { if (e.key === KEY) { merge(state, ls.get(KEY)); emit() } })

  /* ---------- 进度 ---------- */
  // 没有 VIP:简答题关着,所以笔记和圈圈题 1:2 分 100%。
  function chapter(subj, t, c) {
    const ch = `${subj}-${t}-${c.n}`
    const read = !!get('read', ch, 'n')?.v
    const m = c.mcq.filter(id => get('mcq', ch, id)), ok = m.filter(id => get('mcq', ch, id).ok)
    const w = c.wr.filter(id => get('wr', ch, id)?.s > 0)
    const part = (a, b) => b ? a / b : 0
    return {
      read, mcq: m.length, ok: ok.length, mcqAll: c.mcq.length, wr: w.length, wrAll: c.wr.length,
      pct: 100 * ((read ? 1 : 0) + 2 * part(m.length, c.mcq.length)) / 3
    }
  }
  const pc = x => x > 0 && x < 1 ? 1 : Math.floor(x + 1e-9)
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
  const level = (subj, t) => mean((CATALOG[subj]?.levels[t]?.chapters || []).map(c => chapter(subj, t, c).pct))
  const subject = subj => mean(Object.entries(CATALOG[subj]?.levels || {}).flatMap(([t, l]) => l.chapters.map(c => chapter(subj, t, c).pct)))
  const bar = (p, label) => `<span class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc(p)}" aria-label="${esc(label)}"><i style="width:${pc(p)}%"></i></span>`

  /* ---------- 内容 ---------- */
  // 试看站只放免费章节。拿不到的 → lock='paid',画面会显示解锁普通版。
  const shelf = {}
  async function content(ch) {
    if (shelf[ch]) return shelf[ch]
    const r = await fetch(`content/${ch}.json`).catch(() => null)
    if (!r || r.status === 404 || r.status === 403) throw Object.assign(new Error('locked'), { lock: 'paid' })
    if (!r.ok) throw new Error(r.status)
    return shelf[ch] = await r.json()
  }
  // 简答题和参考答案是 VIP 内容,试看站没有。
  const answers = async () => null

  return {
    esc, put, get, content, answers, chapter, level, subject, pc, bar,
    onChange: f => subs.add(f),
    get user() { return null },
    get vip() { return false },
    get canLogin() { return false },
    openLogin: () => { location.href = 'vip.html' }
  }
})()
