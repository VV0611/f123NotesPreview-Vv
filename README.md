# 冲刺 SPM 2026 By Vv — 笔记预览站

Jekyll + GitHub Pages。公开预览站,完整版 PDF 走 VIP Telegram 群。

## 上线步骤

1. GitHub 开一个新 repo(public)
2. 把这个文件夹里**所有东西**丢进去(包括 `_` 开头的文件夹)
3. `git push`
4. repo → **Settings → Pages** → Source 选 `Deploy from a branch` → branch `main` / 资料夹 `/ (root)`
5. 等 1-2 分钟 → 网址是 `https://<你的username>.github.io/<repo名>/`

> 想要网址是 `https://<username>.github.io/`(没有后面那截),repo 名字就要取
> `<你的username>.github.io`。

## 上线前一定要改

| 档案 | 改什么 |
|---|---|
| `_config.yml` | `telegram_free` / `telegram_vip` / `instagram` / `vip_price` |
| `about.md` | 自我介绍 |
| `_data/subjects.yml` | 科目清单(删掉不教的科) |

⚠ 如果 repo 名字**不是** `<username>.github.io`,`_config.yml` 要多加一行:

```yaml
baseurl: "/你的repo名"
```

不加的话 CSS 会整个跑掉。

## 加一篇新笔记

在 `_notes/` 新增一个 `.md`,开头的 front matter 这样写:

```markdown
---
title: "Bab 3 — 标题"
subject: sejarah      # 要对上 _data/subjects.yml 里的 id
chapter: 3
preview: true         # true = 预览版(页尾自动出现 CTA)
                      # false = 完整版
---

内容从这里开始写...
```

存档 → push → 网站自动更新。首页和笔记列表会自己加上去,不用手动改链接。

## 文件结构

```
_config.yml          网站设定
_data/subjects.yml   科目清单
_layouts/note.html   笔记页模板
_includes/cta.html   CTA 区块(改一次,全站生效)
_notes/              笔记放这里 ← 平常只动这个
assets/css/style.scss  样式
index.md             首页
notes.md             全部笔记列表
about.md             关于
```

## 本地预览(选做)

```bash
bundle install
bundle exec jekyll serve
# 打开 http://localhost:4000
```

装 Ruby 很花时间。建议先直接 push 上 GitHub 看效果,熟了再搞 local。
