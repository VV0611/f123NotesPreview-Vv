# 冲刺 F3 2027 — 笔记预览站

Jekyll + GitHub Pages。免费预览:每科每个 Tingkatan 的 Bab 1、Bab 2,
笔记 + 圈圈题完整;其余章节和简答题走 VIP Telegram 群。

网址:https://vv0611.github.io/f123NotesPreview-Vv/

## 上传时最重要的一件事

⚠ **拖「文件夹」进去,不要进到文件夹里面拖文件。**
上次就是进到里面拖,结果 GitHub 把所有文件堆在最外层,build 直接失败。

解压后打开 `f3site`,**全选里面的东西**(5 个文件夹 + 几个散档),一次拖进
GitHub 的 **Add file → Upload files**。

传完 repo 最外层应该看到:
`_data/` `_includes/` `_layouts/` `_notes/` `assets/`
`_config.yml` `index.md` `notes.md` `about.md` `Gemfile` `README.md` `.gitignore`

## 上线前要改

`_config.yml` 里这四个:

`_config.yml` 里的价钱与链接,全部已填:

| 栏位 | 值 |
|---|---|
| `telegram_free` | https://t.me/F3ExamMlyByVV/1 |
| `register_url` | https://f123notes-vv.netlify.app |
| `free_deadline` | 2027 年 1 月 10 日 |
| `price_standard` | RM9.90(之后注册要解锁普通版) |
| `price_vip` | RM29.90 |
| `vip_until` | 用到考完 Form 3 大考 |
| `vip_upgrade` | 之后付费升级 SPM 群 VIP,可折扣 RM5.90 |

⚠ 改价钱只要动 `_config.yml` 这几行,首页方案卡和每页底部 CTA 会一起更新。

## 加一章笔记

1. `_notes/` 新增 `<科目>-t<几年级>-bab<第几章>.md`,例如 `science-t1-bab1.md`
2. `_data/mcq/` 放同名的 `.json`,内容是圈圈题阵列

front matter:

```markdown
---
title: "Bab 1 标题"
subject: science        # 对上 _data/subjects.yml 的 id
form: 1                 # Tingkatan 1 / 2 / 3
chapter: 1
mcq: science-t1-bab1    # 对上 _data/mcq/ 的档名(不含 .json)
preview: true
---

{% raw %}
笔记内容写这里...
{% endraw %}
```

⚠ `{% raw %}` 和 `{% endraw %}` 一定要留着。笔记里如果出现 `{{` 或 `{%`,
没包起来 Jekyll 会当成指令,build 就挂了。

圈圈题 JSON 格式(一题一个物件):

```json
[
  {
    "s": "1.1",
    "q": "题目?",
    "o": ["选项A", "选项B", "选项C", "选项D"],
    "a": 2,
    "zh": "华语解释"
  }
]
```

`a` 是正确答案的位置,**从 0 开始算**(0=A, 1=B, 2=C, 3=D)。

## 进度条

`assets/progress.js` 用浏览器 localStorage 记每个访客自己的进度:
读完笔记占 1/3,圈圈题占 2/3(答几题算几题)。

⚠ 这是**存在访客自己的浏览器**里的,换电脑、清快取就没了。
要跨装置同步就得有登入 —— 那是 Netlify + Supabase 那版的事,这个免费预览站不做。

## 文件结构

```
_config.yml           网站设定
_data/subjects.yml    5 科清单 + 配色
_data/mcq/*.json      每章的圈圈题
_includes/            nav、footer、CTA 等共用零件
_layouts/             default、page、note 三个模板
_notes/*.md           笔记内容 ← 平常只动这里和 _data/mcq/
assets/main.css       全站样式
assets/quiz.js        圈圈题互动
assets/notes.js       把 ⭐⚠💡 段落变成彩色框、表格加外框
assets/progress.js    进度条(localStorage)
index.md              首页
notes.md              科目笔记列表
about.md              关于
```
